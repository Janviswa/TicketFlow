"""schemas.py — Pydantic request/response models"""
from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime


# ─────────────────────────────────────────────
# AUTH
# ─────────────────────────────────────────────

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "employee"
    department: Optional[str] = None


class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    role: Optional[str] = None
    department: Optional[str] = None
    status: Optional[str] = None
    expertise: Optional[List[str]] = None
    workload_pct: Optional[int] = None


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    department: Optional[str] = None
    status: str
    avatar_url: Optional[str] = None
    expertise: Optional[List[str]] = None
    workload_pct: Optional[int] = None
    tickets_resolved: Optional[int] = None
    avg_response_time_hrs: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
# TICKETS
# ─────────────────────────────────────────────

class TicketCreate(BaseModel):
    title: str
    description: str
    category: Optional[str] = None
    priority: Optional[str] = None
    department: Optional[str] = None
    submitter_id: int
    sla_deadline: Optional[datetime] = None
    tags: Optional[List[str]] = []


class TicketUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    category: Optional[str] = None
    department: Optional[str] = None
    assignee_id: Optional[int] = None
    sla_breached: Optional[bool] = None
    resolved_at: Optional[datetime] = None


class TicketResponse(BaseModel):
    id: int
    title: str
    description: str
    status: str
    priority: str
    category: Optional[str] = None
    department: Optional[str] = None
    tags: Optional[str] = None
    submitter_id: int
    assignee_id: Optional[int] = None
    assignee_name: Optional[str] = None
    sla_deadline: Optional[datetime] = None
    sla_breached: bool
    ai_priority: Optional[str] = None
    ai_confidence: Optional[float] = None
    sentiment: Optional[str] = None
    risk_score: Optional[int] = None
    risk_level: Optional[str] = None
    ai_summary: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
# MESSAGES
# ─────────────────────────────────────────────

class MessageCreate(BaseModel):
    sender_id: Optional[int] = None
    content: str
    is_ai: bool = False


class MessageResponse(BaseModel):
    id: int
    ticket_id: int
    sender_id: Optional[int] = None
    content: str
    is_ai: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
# KNOWLEDGE BASE
# ─────────────────────────────────────────────

class KBArticleCreate(BaseModel):
    title: str
    content: str
    category: str
    tags: Optional[List[str]] = []


class KBArticleResponse(BaseModel):
    id: int
    title: str
    content: str
    category: str
    tags: Optional[Any] = None
    views: int
    helpful_votes: int
    created_at: datetime

    class Config:
        from_attributes = True


class IngestTextRequest(BaseModel):
    title: str
    content: str
    category: str
    tags: Optional[List[str]] = []


class IngestTextResponse(BaseModel):
    title: str
    category: str
    chunks: int
    vectors: int
    message: str


# ─────────────────────────────────────────────
# ASSIGNMENTS
# ─────────────────────────────────────────────

class AssignmentResponse(BaseModel):
    id: int
    ticket_id: int
    agent_id: int
    method: str
    confidence: float
    reason: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
# ANALYTICS
# ─────────────────────────────────────────────

class AnalyticsResponse(BaseModel):
    total_tickets: int
    open_tickets: int
    resolved_tickets: int
    critical_tickets: int
    resolution_rate: float


# ─────────────────────────────────────────────
# AI — CLASSIFY
# ─────────────────────────────────────────────

class AIClassifyRequest(BaseModel):
    title: str
    description: str


class AIClassifyResponse(BaseModel):
    priority: str
    category: str
    sentiment: str
    confidence: float
    tags: List[str] = []
    routed_team: str = ""


# ─────────────────────────────────────────────
# AI — RISK
# ─────────────────────────────────────────────

class AIRiskRequest(BaseModel):
    title: str
    description: str


class AIRiskResponse(BaseModel):
    score: int
    level: str
    summary: str
    factors: List[str] = []
    routed_team: str = ""


# ─────────────────────────────────────────────
# AI — SUMMARIZE
# ─────────────────────────────────────────────

class AISummarizeRequest(BaseModel):
    content: str


class AISummarizeResponse(BaseModel):
    summary: str
    key_points: List[str] = []
    estimated_resolution: str = "Unknown"


# ─────────────────────────────────────────────
# AI — ASSIGN
# ─────────────────────────────────────────────

class AIAssignRequest(BaseModel):
    ticket_id: int
    category: str
    priority: str


class AIAssignResponse(BaseModel):
    agent_id: int
    agent_name: str
    confidence: float
    reason: str
    routed_team: str = ""
    alternatives: List[dict] = []


# ─────────────────────────────────────────────
# AI — REPLY
# ─────────────────────────────────────────────

class AIReplyRequest(BaseModel):
    ticket_id: int
    context: str


class AIReplyResponse(BaseModel):
    reply: str
    sources: List[str] = []
    confidence: float


# ─────────────────────────────────────────────
# AI — CHAT  (RAG employee assistant)
# ─────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str       # "user" | "assistant"
    content: str


class AIChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []
    user_id: Optional[int] = None
    department: Optional[str] = None


class AIChatResponse(BaseModel):
    response: str
    sources: List[str] = []
    can_resolve: bool = True
    suggest_ticket: bool = False
    suggested_ticket_title: Optional[str] = None
    suggested_ticket_description: Optional[str] = None
    confidence: float = 1.0


# ─────────────────────────────────────────────
# INCIDENTS
# ─────────────────────────────────────────────

class IncidentCreate(BaseModel):
    title: str
    description: Optional[str] = None
    severity: str
    affected_systems: Optional[List[str]] = []
    risk_type: Optional[str] = None


class IncidentResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    severity: str
    status: str
    affected_systems: Optional[Any] = None
    risk_type: Optional[str] = None
    created_at: datetime
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True