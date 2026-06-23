"""
ai_services.py — Groq-powered AI services
─────────────────────────────────────────────────────────
Models:
  • Llama 4 Scout (meta-llama/llama-4-scout-17b-16e-instruct) via Groq API
      → RAG chat, ticket classification, risk analysis,
        summarization, reply suggestion
  • sentence-transformers (all-MiniLM-L6-v2)
      → embeddings for ChromaDB RAG (unchanged)
  • ChromaDB
      → vector store for company policy + KB articles
"""
from __future__ import annotations

import json
import logging
import re
from dataclasses import dataclass, field
from typing import List, Optional

import httpx

import config
from vector_store import search_knowledge

logger = logging.getLogger(__name__)

# ──────────────────────────────────────────────
# TEAM ROUTING MAP
# ──────────────────────────────────────────────

TEAM_ROUTING: dict[str, str] = {
    "Security":       "Security Team",
    "Network":        "Network & Infrastructure Team",
    "Email":          "Communications & Collaboration Team",
    "Software":       "Software Support Team",
    "Hardware":       "Hardware & Facilities Team",
    "Cloud":          "Cloud & DevOps Team",
    "Database":       "Database Administration Team",
    "Authentication": "Security Team",
    "HR":             "HR Team",
    "Finance":        "Finance & Payroll Team",
    "Access":         "IT Access Management Team",
    "Other":          "General IT Support",
}

RISK_TEAM_OVERRIDE: dict[str, str] = {
    "critical": "Security Team",   # all critical tickets go to security first
    "high":     None,              # stay with category-based team
    "medium":   None,
    "low":      None,
    "none":     None,
}


def resolve_team(category: str, risk_level: str = "low") -> str:
    """Return the correct team name based on category + risk level."""
    if risk_level == "critical":
        override = RISK_TEAM_OVERRIDE.get("critical")
        if override:
            return override
    return TEAM_ROUTING.get(category, TEAM_ROUTING["Other"])


# ──────────────────────────────────────────────
# GROQ API CALL
# ──────────────────────────────────────────────

async def _groq(
    messages: list,
    max_tokens: int = 1024,
    temperature: float = 0.3,
    expect_json: bool = False,
) -> str:
    """
    Call Groq's OpenAI-compatible chat completions endpoint.
    Returns the assistant message content as a string.
    """
    if not config.GROQ_API_KEY:
        logger.error("GROQ_API_KEY is not set in .env")
        return ""

    payload: dict = {
        "model":       config.GROQ_MODEL,
        "messages":    messages,
        "max_tokens":  max_tokens,
        "temperature": temperature,
    }
    # Note: Groq does not support a thinking/reasoning disable parameter.
    # JSON extraction handles think blocks via _extract_json.

    headers = {
        "Authorization": f"Bearer {config.GROQ_API_KEY}",
        "Content-Type":  "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                config.GROQ_API_URL,
                json=payload,
                headers=headers,
            )
            resp.raise_for_status()
            data = resp.json()
            raw_content = data["choices"][0]["message"]["content"]
            logger.debug(f"Groq raw response (first 300): {raw_content[:300]}")
            return raw_content  # return raw — callers handle think blocks
    except httpx.HTTPStatusError as e:
        logger.error(f"Groq HTTP error {e.response.status_code}: {e.response.text}")
        return ""
    except Exception as e:
        logger.error(f"Groq call failed: {e}")
        return ""


def _find_json_candidates(text: str) -> list:
    """Find all complete {...} blocks in text and return valid JSON ones."""
    text = re.sub(r"```(?:json)?|```", "", text)
    candidates = []
    i = 0
    while i < len(text):
        if text[i] != "{":
            i += 1
            continue
        depth = 0
        in_string = False
        escape = False
        j = i
        while j < len(text):
            c = text[j]
            if escape:
                escape = False
                j += 1
                continue
            if c == "\\":
                escape = True
                j += 1
                continue
            if c == '"':
                in_string = not in_string
            if not in_string:
                if c == "{":
                    depth += 1
                elif c == "}":
                    depth -= 1
                    if depth == 0:
                        snippet = text[i:j+1]
                        try:
                            json.loads(snippet)
                            candidates.append(snippet)
                        except Exception:
                            pass
                        break
            j += 1
        i += 1
    return candidates


def _extract_json(text: str) -> str:
    """Extract the best JSON object from raw Qwen3.6 output.

    Strategy:
    1. Strip <think> block → look for JSON after it (the real answer).
    2. If nothing found after stripping, search inside the think block
       for the last valid JSON (model put answer inside reasoning).
    3. Return the last valid JSON found — most likely the final answer.
    """
    # Step 1: try after stripping think blocks
    stripped = re.sub(r"<think>.*?</think>", "", text, flags=re.DOTALL)
    stripped = re.sub(r"<think>.*",          "", stripped, flags=re.DOTALL).strip()
    if stripped:
        candidates = _find_json_candidates(stripped)
        if candidates:
            return candidates[-1]  # last = final answer

    # Step 2: fall back to searching raw text (inside think block)
    candidates = _find_json_candidates(text)
    if candidates:
        return candidates[-1]

    return ""


def _strip_think(text: str) -> str:
    """Strip <think>...</think> blocks. Used only for plain text responses."""
    text = re.sub(r"<think>.*?</think>", "", text, flags=re.DOTALL)
    text = re.sub(r"<think>.*", "", text, flags=re.DOTALL)
    return text.strip()


def _repair_json(text: str) -> str:
    """Attempt to fix common LLM JSON generation mistakes.

    The most frequent failure is an unclosed string value, e.g.:
        {"level": "low, "factors": [...]}
                        ↑ missing closing quote before the comma

    Strategy:
    1. Strip markdown fences.
    2. For each string value that is not closed before a comma/brace,
       insert the missing closing quote.
    3. Return the repaired text so _find_json_candidates can parse it.
    """
    # Strip markdown fences
    text = re.sub(r"```(?:json)?|```", "", text).strip()

    # Fix pattern: "key": "value,   →  "key": "value",
    # Matches a quoted key, colon, opening quote, non-quote chars, then
    # a comma or closing brace WITHOUT a prior closing quote.
    text = re.sub(
        r'(:\s*")([^"]*?)(\s*[,\}])',
        lambda m: m.group(1) + m.group(2) + '"' + m.group(3),
        text,
    )
    return text


def _parse_json(raw: str) -> dict:
    """Parse JSON from Groq/Qwen3.6 response.
    Scans the entire raw output including think blocks for a valid JSON object.
    Falls back to a repair pass for common LLM quoting mistakes.
    """
    if not raw:
        logger.warning("JSON parse failed: empty response from model")
        return {}
    try:
        extracted = _extract_json(raw)
        if not extracted:
            # Attempt a repair pass on the full raw text before giving up
            repaired = _repair_json(raw)
            extracted = _extract_json(repaired)
            if not extracted:
                logger.warning(f"JSON parse failed: no JSON found. Full raw:\n{raw}")
                return {}
            logger.info("JSON recovered after repair pass")
        return json.loads(extracted)
    except Exception as e:
        logger.warning(f"JSON parse failed ({e}). Raw[:200]: {raw[:200]}")
        return {}


# ──────────────────────────────────────────────
# DATA CLASSES
# ──────────────────────────────────────────────

@dataclass
class ClassifyResult:
    priority:    str = "medium"
    category:    str = "Other"
    sentiment:   str = "neutral"
    confidence:  float = 0.0
    tags:        List[str] = field(default_factory=list)
    routed_team: str = ""


@dataclass
class RiskResult:
    score:       int = 0
    level:       str = "none"
    summary:     str = ""
    factors:     List[str] = field(default_factory=list)
    routed_team: str = ""


@dataclass
class SummarizeResult:
    summary:              str = ""
    key_points:           List[str] = field(default_factory=list)
    estimated_resolution: str = "Unknown"


@dataclass
class AssignResult:
    agent_id:    int = 0
    agent_name:  str = ""
    confidence:  float = 0.0
    reason:      str = ""
    routed_team: str = ""
    alternatives: List[dict] = field(default_factory=list)


@dataclass
class ReplyResult:
    reply:      str = ""
    sources:    List[str] = field(default_factory=list)
    confidence: float = 0.0


@dataclass
class ChatResult:
    response:                   str = ""
    sources:                    List[str] = field(default_factory=list)
    can_resolve:                bool = True
    suggest_ticket:             bool = False
    suggested_ticket_title:     Optional[str] = None
    suggested_ticket_description: Optional[str] = None
    confidence:                 float = 1.0


# ──────────────────────────────────────────────
# CLASSIFY TICKET
# ──────────────────────────────────────────────

async def classify_ticket(title: str, description: str) -> ClassifyResult:
    """
    Use Groq to classify ticket priority, category, and sentiment.
    Falls back to keyword heuristics if Groq fails.
    """
    system = "/nothink"
    user_prompt = (
        f"Classify this IT support ticket. "
        f"Reply with ONLY a JSON object, no other text.\n"
        f"Format: {{\"priority\": \"medium\", \"category\": \"Other\", \"sentiment\": \"neutral\", \"confidence\": 0.8, \"tags\": []}}\n"
        f"CATEGORY — pick exactly one:\n"
        f"  Security|Network|Email|Software|Hardware|Cloud|Database|Authentication|HR|Finance|Access|Other\n"
        f"  - Finance: invoices, vendor payments, payroll/salary processing, expense reimbursements, billing, budget/cost issues.\n"
        f"  - HR: leave requests, benefits enrollment, onboarding/offboarding, personnel records, performance reviews, workplace policy questions that are NOT about money.\n"
        f"  - Rule: if the ticket is about money not being paid or processed correctly (salary, invoice, reimbursement, vendor payment), use Finance — even if employees are the ones affected.\n\n"
        f"PRIORITY — pick exactly one, based on scope of impact, not on emotional tone:\n"
        f"  critical: active security breach, data loss, or a system/service down that blocks an entire team or all users. Needs response within minutes.\n"
        f"  high: a specific process is broken and affects multiple people or has direct financial/compliance impact (e.g. payroll failed for several employees). Needs same-day response.\n"
        f"  medium: a single transaction, account, or process is wrong/delayed/overdue and affects one person or one external party, but other work can continue. Needs response within a few days.\n"
        f"  low: a minor inconvenience, cosmetic issue, or general question with no deadline or financial impact.\n\n"
        f"Examples:\n"
        f"  'Vendor invoice unpaid for 2 weeks, vendor asking for an update' → priority=medium (single vendor, overdue but not blocking operations), category=Finance\n"
        f"  'Several employees did not receive their salary this month' → priority=high (multiple people, financial harm, but not a breach/outage), category=Finance\n"
        f"  'My expense reimbursement amount is wrong' → priority=medium (single employee, financial discrepancy, no outage), category=Finance\n"
        f"  'Production database is down for all users' → priority=critical, category=Database\n\n"
        f"sentiment: positive|neutral|frustrated|angry\n"
        f"confidence: 0.0-1.0 — how certain you are given the information provided\n"
        f"tags: up to 5 keywords\n\n"
        f"Title: {title}\nDescription: {description}"
    )
    messages = [
        {"role": "system", "content": system},
        {"role": "user",   "content": user_prompt},
    ]

    raw  = await _groq(messages, max_tokens=2048, temperature=0.1, expect_json=True)
    data = _parse_json(raw)

    result = ClassifyResult(
        priority   = data.get("priority",   "medium"),
        category   = data.get("category",   "Other"),
        sentiment  = data.get("sentiment",  "neutral"),
        confidence = float(data.get("confidence", 0.80)),
        tags       = data.get("tags", []),
    )
    result.routed_team = resolve_team(result.category)
    return result


# ──────────────────────────────────────────────
# RISK ANALYSIS
# ──────────────────────────────────────────────

async def analyze_risk(title: str, description: str) -> RiskResult:
    """
    Use Groq to evaluate risk level and route to the correct team.
    """
    risk_prompt = (
    f"Analyze the risk of this IT support ticket. "
    f"Reply with ONLY valid JSON — no markdown, no explanation, no trailing text.\n"
    f"Every string value MUST be properly closed with a double-quote before the comma or closing brace.\n"
    f"Format: {{\"score\": 12, \"level\": \"none\", \"factors\": [], \"summary\": \"\"}}\n"

    f"score: integer between 5 and 95 — never use 0 or 100.\n"
    f"level: one of: none, low, medium, high, critical\n"
    f"factors: JSON array of short reason strings\n"
    f"summary: one sentence string\n\n"

    f"Risk Levels:\n"

    f"none (5-14):\n"
    f"- Information request\n"
    f"- General question\n"
    f"- No operational impact\n\n"

    f"low (15-34):\n"
    f"- Password reset\n"
    f"- Account unlock\n"
    f"- Software installation request\n"
    f"- Single user issue\n"
    f"- Minor inconvenience\n\n"

    f"medium (35-59):\n"
    f"- Invoice payment delay\n"
    f"- Expense reimbursement issue\n"
    f"- Vendor payment pending\n"
    f"- Approval workflow failure\n"
    f"- Payroll preparation delayed\n"
    f"- Department-level process disruption\n"
    f"- Multiple employees affected but work can continue\n\n"

    f"high (60-79):\n"
    f"- Payroll not credited\n"
    f"- Salary processing failure\n"
    f"- Major financial process unavailable\n"
    f"- Multiple departments affected\n"
    f"- Compliance risk\n"
    f"- Critical business operations impacted\n\n"

    f"critical (80-95):\n"
    f"- Data breach\n"
    f"- Unauthorized access\n"
    f"- Ransomware attack\n"
    f"- Production outage\n"
    f"- Company-wide service disruption\n"
    f"- Data loss\n\n"

    f"Examples:\n"
    f"Password expired -> low (15-25)\n"
    f"Software installation request -> low (15-25)\n"
    f"My reimbursement amount is incorrect -> medium (35-45)\n"
    f"Invoice approval workflow failure -> medium (40-55)\n"
    f"Vendor payments delayed for several invoices -> medium (45-55)\n"
    f"Payroll verification process stuck -> medium (40-55)\n"
    f"Several employees did not receive salary -> high (65-75)\n"
    f"Production database unavailable -> critical (85-95)\n"
    f"Ransomware attack detected -> critical (90-95)\n\n"

    f"Return realistic scores. Do not always return the same score for tickets in the same level.\n"
    f"Different medium-risk tickets should have different scores based on severity.\n\n"
    f"Different tickets must not receive identical scores unless their severity and impact are nearly identical.\n"

    f"Title: {title}\n"
    f"Description: {description}"
)
    messages = [
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user",   "content": risk_prompt},
    ]

    raw  = await _groq(messages, max_tokens=2048, temperature=0.1, expect_json=True)
    data = _parse_json(raw)

    score = int(data.get("score", 10))
    level = data.get("level", "none")

    # Enforce per-level score bands (floor, ceiling) — never allow 0 or 100
    level_bands = {
        "none":     (5,  14),
        "low":      (15, 34),
        "medium":   (35, 59),
        "high":     (60, 79),
        "critical": (80, 95),
    }
    if level in level_bands:
        lo, hi = level_bands[level]
        score = max(lo, min(score, hi))
    else:
        score = max(5, min(score, 95))

    result = RiskResult(
        score   = score,
        level   = level,
        summary = data.get("summary", ""),
        factors = data.get("factors", []),
    )
    result.routed_team = resolve_team("Security" if level == "critical" else "Other", level)
    return result


# ──────────────────────────────────────────────
# SUMMARIZE TICKET
# ──────────────────────────────────────────────

async def summarize_ticket(content: str) -> SummarizeResult:
    summarize_prompt = (
        f"Summarize this IT support ticket. Reply with ONLY a JSON object, no other text.\n"
        f"Format: {{\"summary\": \"2-3 sentence summary\", \"key_points\": [\"action 1\"], \"estimated_resolution\": \"2-4 hours\"}}\n\n"
        f"Ticket content:\n{content}"
    )
    messages = [
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user",   "content": summarize_prompt},
    ]

    raw  = await _groq(messages, max_tokens=2048, temperature=0.3, expect_json=True)
    data = _parse_json(raw)

    return SummarizeResult(
        summary              = data.get("summary",              raw[:200] if raw else "Unable to summarize."),
        key_points           = data.get("key_points",           []),
        estimated_resolution = data.get("estimated_resolution", "Unknown"),
    )


# ──────────────────────────────────────────────
# SMART ASSIGNMENT
# ──────────────────────────────────────────────

# These would ideally come from the DB — kept here for now as a fallback map
EXPERTISE_MAP: dict[str, list] = {
    "Network":        ["James Wilson", "Elena Rodriguez"],
    "Security":       ["James Wilson"],
    "Email":          ["Priya Patel", "Elena Rodriguez"],
    "Software":       ["Priya Patel"],
    "Hardware":       ["Elena Rodriguez"],
    "Cloud":          ["James Wilson", "Priya Patel"],
    "Database":       ["Priya Patel"],
    "Authentication": ["James Wilson", "Priya Patel"],
    "HR":             ["Priya Patel"],
    "Finance":        ["Priya Patel"],
    "Access":         ["James Wilson"],
}

AGENT_WORKLOAD: dict[str, int] = {
    "James Wilson":    65,
    "Priya Patel":     40,
    "Elena Rodriguez": 80,
}

AGENT_IDS: dict[str, int] = {
    "James Wilson":    3,
    "Priya Patel":     4,
    "Elena Rodriguez": 6,
}


async def smart_assign(ticket_id, category: str, priority: str, db=None):

    # Use real support agents from database
    if db:
        from models import User, UserRole

        support_agent = (
            db.query(User)
            .filter(User.role == UserRole.support)
            .first()
        )

        if support_agent:
            return AssignResult(
                agent_id=support_agent.id,
                agent_name=support_agent.name,
                confidence=1.0,
                reason="Assigned to available support agent",
                routed_team="General IT Support"
            )

    candidates = EXPERTISE_MAP.get(category, list(AGENT_WORKLOAD.keys()))

    scored = []

    for name in candidates:
        workload = AGENT_WORKLOAD.get(name, 100)
        capacity_score = (100 - workload) / 100
        expertise_score = 1.0
        final = 0.6 * capacity_score + 0.4 * expertise_score
        scored.append((name, final))

    scored.sort(key=lambda x: x[1], reverse=True)
    best_name, best_score = scored[0]

    alternatives = [
        {"name": n, "score": round(s, 2), "workload": AGENT_WORKLOAD.get(n, 0)}
        for n, s in scored[1:3]
    ]

    result = AssignResult(
        agent_id=AGENT_IDS.get(best_name, 3),
        agent_name=best_name,
        confidence=round(best_score, 2),
        reason=f"Best expertise match for {category}. Current workload: {AGENT_WORKLOAD.get(best_name)}%.",
        alternatives=alternatives,
    )

    result.routed_team = resolve_team(category)
    return result

# ──────────────────────────────────────────────
# RAG REPLY SUGGESTION (for support agents)
# ──────────────────────────────────────────────

async def suggest_reply(ticket_id: int, context: str) -> ReplyResult:
    kb_results = await search_knowledge(context, limit=4)
    relevant   = [r for r in kb_results if r["distance"] < 0.65]

    kb_context = "\n\n---\n\n".join(
        f"[{r['title']}]\n{r['content']}" for r in relevant
    )
    sources = list({r["title"] for r in relevant})

    system = (
        "You are an expert IT support agent. "
        "Write a helpful, professional reply to the ticket. "
        "Use the knowledge base excerpts provided. "
        "Be concise (max 3 paragraphs). Cite specific steps when possible. "
        "If no relevant KB articles exist, give your best general guidance."
    )
    messages = [
        {"role": "system", "content": system},
        {
            "role":    "user",
            "content": (
                f"Ticket context:\n{context}\n\n"
                f"Knowledge base:\n{kb_context or 'No matching articles found.'}"
            ),
        },
    ]

    raw_reply = await _groq(messages, max_tokens=500, temperature=0.4)
    reply = _strip_think(raw_reply)

    return ReplyResult(
        reply      = reply or "Thank you for your ticket. Our team is reviewing your issue and will respond shortly.",
        sources    = sources,
        confidence = 0.90 if relevant else 0.60,
    )


# ──────────────────────────────────────────────
# RAG CHAT — Employee AI Assistant
# ──────────────────────────────────────────────

# Confidence threshold — below this we consider the question unresolvable
CONFIDENCE_THRESHOLD = 0.45

async def chat_with_rag(
    message: str,
    history: list,
    department: Optional[str] = None,
) -> ChatResult:
    """
    1. Search ChromaDB for relevant policy / KB chunks.
    2. If strong matches found → answer with Groq grounded in those chunks.
    3. If weak/no matches → tell the employee we can't find the answer and
       offer to raise a ticket, pre-filling title + description.
    """
    # ── Step 1: Retrieve relevant chunks ──
    kb_results = await search_knowledge(message, limit=5)
    relevant   = [r for r in kb_results if r["distance"] < 0.70]
    best_score = (1 - relevant[0]["distance"] / 2) if relevant else 0.0

    sources    = list({r["title"] for r in relevant})
    kb_context = "\n\n---\n\n".join(
        f"[Source: {r['title']}]\n{r['content']}" for r in relevant
    )

    # ── Step 2: Build conversation history for Groq ──
    conv_history = [
        {"role": m["role"] if isinstance(m, dict) else m.role,
         "content": m["content"] if isinstance(m, dict) else m.content}
        for m in history[-6:]   # last 6 turns only
    ]

    # ── Step 3: Groq call ──
    system = (
        "You are TicketFlow AI, an intelligent IT support assistant for employees. "
        "Your job is to answer questions about company IT policies, procedures, and common issues. "
        "ALWAYS ground your answers in the provided knowledge base context. "
        "If the context clearly answers the question, answer directly and cite the source. "
        "If the context is insufficient or irrelevant, honestly say you could not find a clear policy answer "
        "and recommend raising a support ticket.\n\n"
        "Rules:\n"
        "- Be concise and friendly\n"
        "- Cite the policy document name when you use it\n"
        "- If recommending a ticket, say so clearly but do NOT generate the JSON yourself\n"
        "- Never make up policies that aren't in the context\n"
        f"{'- The employee is in the ' + department + ' department.' if department else ''}"
    )

    user_content = (
        f"Knowledge base context:\n{kb_context or 'No relevant articles found.'}\n\n"
        f"Employee question: {message}"
    )

    messages = [
        {"role": "system", "content": system},
        *conv_history,
        {"role": "user",   "content": user_content},
    ]

    raw_response = await _groq(messages, max_tokens=600, temperature=0.4)
    response = _strip_think(raw_response)

    if not response:
        return ChatResult(
            response        = "I'm having trouble connecting right now. Please try again or raise a ticket directly.",
            can_resolve     = False,
            suggest_ticket  = True,
            suggested_ticket_title       = message[:100],
            suggested_ticket_description = message,
            confidence      = 0.0,
        )

    # ── Step 4: Decide if we resolved it ──
    unresolved_signals = [
        "cannot find",
        "could not find",
        "don't have information",
        "no information",
        "raise a ticket",
        "create a ticket",
        "not covered",
        "outside my knowledge",
        "i'm not sure",
        "please contact",
    ]
    response_lower = response.lower()
    ai_flagged_unresolved = any(sig in response_lower for sig in unresolved_signals)
    low_confidence        = best_score < CONFIDENCE_THRESHOLD

    can_resolve    = not (ai_flagged_unresolved or low_confidence)
    suggest_ticket = not can_resolve

    # ── Step 5: Pre-fill ticket suggestion if needed ──
    suggested_title       = None
    suggested_description = None

    if suggest_ticket:
        # Ask Groq to generate a clean ticket title
        title_resp = await _groq(
            messages=[
                {"role": "system",  "content": "Generate a concise IT support ticket title (max 10 words) for this employee question. Return only the title, nothing else."},
                {"role": "user",    "content": message},
            ],
            max_tokens=30,
            temperature=0.2,
        )
        suggested_title       = _strip_think(title_resp).strip('"') if title_resp else message[:80]
        suggested_description = (
            f"Employee question: {message}\n\n"
            f"AI could not resolve from knowledge base.\n"
            f"Department: {department or 'Not specified'}"
        )

    return ChatResult(
        response                    = response,
        sources                     = sources,
        can_resolve                 = can_resolve,
        suggest_ticket              = suggest_ticket,
        suggested_ticket_title      = suggested_title,
        suggested_ticket_description = suggested_description,
        confidence                  = round(best_score, 3),
    )