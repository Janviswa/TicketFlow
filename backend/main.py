"""
TicketFlow Backend — FastAPI + SQLAlchemy + ChromaDB + Groq AI
"""
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import Optional, List
import uvicorn

from database import get_db, engine, Base
from models import User, Ticket, TicketMessage, Assignment, KnowledgeBase, TicketLog, Incident, Department
from schemas import (
    UserCreate, UserResponse, UserUpdate,
    TicketCreate, TicketResponse, TicketUpdate,
    MessageCreate, MessageResponse,
    KBArticleCreate, KBArticleResponse,
    AssignmentResponse, AnalyticsResponse,
    AIClassifyRequest, AIClassifyResponse,
    AIRiskRequest, AIRiskResponse,
    AISummarizeRequest, AISummarizeResponse,
    AIAssignRequest, AIAssignResponse,
    AIReplyRequest, AIReplyResponse,
    AIChatRequest, AIChatResponse,
    IncidentCreate, IncidentResponse,
    IngestTextRequest, IngestTextResponse,
)
from ai_services import (
    classify_ticket, analyze_risk, summarize_ticket,
    smart_assign, suggest_reply, chat_with_rag
)
from auth import create_token, verify_token, hash_password, verify_password
import config

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TicketFlow API",
    description="Intelligent IT Operations Platform — Groq + RAG",
    version="2.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


# ─────────────────────────────────────────────
# AUTH
# ─────────────────────────────────────────────

@app.post("/api/auth/register", response_model=UserResponse, tags=["Auth"])
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        role=user_data.role,
        department=user_data.department,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@app.post("/api/auth/login", tags=["Auth"])
async def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form.username).first()
    if not user or not verify_password(form.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token({"sub": str(user.id), "role": user.role})
    return {"access_token": token, "token_type": "bearer", "user": UserResponse.from_orm(user)}


@app.get("/api/auth/me", response_model=UserResponse, tags=["Auth"])
async def get_me(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    payload = verify_token(token)
    user = db.query(User).filter(User.id == int(payload["sub"])).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


# ─────────────────────────────────────────────
# TICKETS
# ─────────────────────────────────────────────

@app.get("/api/tickets", response_model=List[TicketResponse], tags=["Tickets"])
async def list_tickets(
    status: Optional[str] = None,
    priority: Optional[str] = None,
    assignee_id: Optional[int] = None,
    submitter_id: Optional[int] = None,
    department: Optional[str] = None,
    page: int = 1,
    limit: int = 20,
    db: Session = Depends(get_db),
):
    query = db.query(Ticket)
    if status:       query = query.filter(Ticket.status == status)
    if priority:     query = query.filter(Ticket.priority == priority)
    if assignee_id:  query = query.filter(Ticket.assignee_id == assignee_id)
    if submitter_id: query = query.filter(Ticket.submitter_id == submitter_id)
    if department:   query = query.filter(Ticket.department == department)
    tickets = query.order_by(Ticket.created_at.desc()).offset((page - 1) * limit).limit(limit).all()
    return tickets


@app.post("/api/tickets", response_model=TicketResponse, tags=["Tickets"])
async def create_ticket(data: TicketCreate, db: Session = Depends(get_db)):
    # Run AI classification + risk analysis in parallel-ish
    ai   = await classify_ticket(data.title, data.description)
    risk = await analyze_risk(data.title, data.description)

    ticket = Ticket(
        title=data.title,
        description=data.description,
        category=data.category or ai.category,
        priority=data.priority or ai.priority,
        department=data.department,
        submitter_id=data.submitter_id,
        sla_deadline=data.sla_deadline,
        ai_priority=ai.priority,
        ai_confidence=ai.confidence,
        sentiment=ai.sentiment,
        risk_score=risk.score,
        risk_level=risk.level,
        ai_summary=risk.summary,
        tags=",".join(data.tags) if data.tags else "",
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)

    # Auto-assign to correct team/agent
    assignment = await smart_assign(ticket.id, ticket.category, ticket.priority, db)

    if assignment:
        user_exists = db.query(User).filter(
            User.id == assignment.agent_id
        ).first()

        if user_exists:
            ticket.assignee_id = assignment.agent_id
            db.commit()

    # Log creation
    log = TicketLog(ticket_id=ticket.id, user_id=data.submitter_id, action="created",
                    new_value=f"routed_team={ai.routed_team}, risk={risk.level}")
    db.add(log)
    db.commit()

    return ticket


@app.get("/api/tickets/{ticket_id}", response_model=TicketResponse, tags=["Tickets"])
async def get_ticket(ticket_id: int, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket


@app.put("/api/tickets/{ticket_id}", response_model=TicketResponse, tags=["Tickets"])
async def update_ticket(ticket_id: int, data: TicketUpdate, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    for field, value in data.dict(exclude_unset=True).items():
        setattr(ticket, field, value)
    db.commit()
    db.refresh(ticket)
    return ticket


@app.delete("/api/tickets/{ticket_id}", tags=["Tickets"])
async def delete_ticket(ticket_id: int, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    db.delete(ticket)
    db.commit()
    return {"message": "Ticket deleted"}


# ─────────────────────────────────────────────
# TICKET MESSAGES
# ─────────────────────────────────────────────

@app.get("/api/tickets/{ticket_id}/messages", response_model=List[MessageResponse], tags=["Messages"])
async def get_messages(ticket_id: int, db: Session = Depends(get_db)):
    return db.query(TicketMessage).filter(TicketMessage.ticket_id == ticket_id).order_by(TicketMessage.created_at).all()


@app.post("/api/tickets/{ticket_id}/messages", response_model=MessageResponse, tags=["Messages"])
async def add_message(ticket_id: int, data: MessageCreate, db: Session = Depends(get_db)):
    msg = TicketMessage(
        ticket_id=ticket_id,
        sender_id=data.sender_id,
        content=data.content,
        is_ai=data.is_ai,
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg


# ─────────────────────────────────────────────
# AI SERVICES
# ─────────────────────────────────────────────

@app.post("/api/ai/classify", response_model=AIClassifyResponse, tags=["AI"])
async def ai_classify(req: AIClassifyRequest):
    """Classify ticket priority, category, sentiment and routing team using Groq."""
    result = await classify_ticket(req.title, req.description)
    return AIClassifyResponse(
        priority=result.priority,
        category=result.category,
        sentiment=result.sentiment,
        confidence=result.confidence,
        tags=result.tags,
        routed_team=result.routed_team,
    )


@app.post("/api/ai/risk", response_model=AIRiskResponse, tags=["AI"])
async def ai_risk(req: AIRiskRequest):
    """Evaluate risk level and identify responsible team using Groq."""
    result = await analyze_risk(req.title, req.description)
    return AIRiskResponse(
        score=result.score,
        level=result.level,
        summary=result.summary,
        factors=result.factors,
        routed_team=result.routed_team,
    )


@app.post("/api/ai/summarize", response_model=AISummarizeResponse, tags=["AI"])
async def ai_summarize(req: AISummarizeRequest):
    """Summarize ticket content using Groq."""
    result = await summarize_ticket(req.content)
    return AISummarizeResponse(
        summary=result.summary,
        key_points=result.key_points,
        estimated_resolution=result.estimated_resolution,
    )


@app.post("/api/ai/assign", response_model=AIAssignResponse, tags=["AI"])
async def ai_assign(req: AIAssignRequest, db: Session = Depends(get_db)):
    """Smart ticket assignment based on expertise and workload."""
    result = await smart_assign(req.ticket_id, req.category, req.priority, db)
    return AIAssignResponse(
        agent_id=result.agent_id,
        agent_name=result.agent_name,
        confidence=result.confidence,
        reason=result.reason,
        routed_team=result.routed_team,
        alternatives=result.alternatives,
    )


@app.post("/api/ai/suggest-reply", response_model=AIReplyResponse, tags=["AI"])
async def ai_suggest_reply(req: AIReplyRequest):
    """Generate suggested reply using RAG + Groq."""
    result = await suggest_reply(req.ticket_id, req.context)
    return AIReplyResponse(
        reply=result.reply,
        sources=result.sources,
        confidence=result.confidence,
    )


@app.post("/api/ai/chat", response_model=AIChatResponse, tags=["AI"])
async def ai_chat(req: AIChatRequest):
    """
    RAG-powered employee assistant.
    - Searches company policy knowledge base
    - Answers grounded in retrieved documents
    - If unresolvable, sets suggest_ticket=True with pre-filled title/description
    """
    result = await chat_with_rag(
        message=req.message,
        history=[m.dict() for m in req.history],
        department=req.department,
    )
    return AIChatResponse(
        response=result.response,
        sources=result.sources,
        can_resolve=result.can_resolve,
        suggest_ticket=result.suggest_ticket,
        suggested_ticket_title=result.suggested_ticket_title,
        suggested_ticket_description=result.suggested_ticket_description,
        confidence=result.confidence,
    )


# ─────────────────────────────────────────────
# KNOWLEDGE BASE
# ─────────────────────────────────────────────

@app.get("/api/knowledge", response_model=List[KBArticleResponse], tags=["Knowledge"])
async def list_knowledge(
    category: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(KnowledgeBase)
    if category: query = query.filter(KnowledgeBase.category == category)
    if search:   query = query.filter(KnowledgeBase.title.contains(search))
    return query.order_by(KnowledgeBase.views.desc()).all()


@app.post("/api/knowledge", response_model=KBArticleResponse, tags=["Knowledge"])
async def create_knowledge(data: KBArticleCreate, db: Session = Depends(get_db)):
    article = KnowledgeBase(**data.dict())
    db.add(article)
    db.commit()
    db.refresh(article)
    # Also ingest into ChromaDB for RAG
    from vector_store import ingest_document
    await ingest_document(data.title, data.content, data.category, data.tags)
    return article


@app.post("/api/knowledge/ingest-text", response_model=IngestTextResponse, tags=["Knowledge"])
async def ingest_text(req: IngestTextRequest, db: Session = Depends(get_db)):
    """
    Ingest a plain-text policy document into ChromaDB AND save to SQL DB.
    Use this to feed company policies, HR docs, IT guidelines, etc.
    """
    from vector_store import ingest_document
    # Save to SQL so it appears in the knowledge base list
    existing = db.query(KnowledgeBase).filter(KnowledgeBase.title == req.title).first()
    if not existing:
        article = KnowledgeBase(
            title=req.title,
            content=req.content,
            category=req.category or "General",
            tags=req.tags or [],
        )
        db.add(article)
        db.commit()
    # Also ingest into ChromaDB for RAG
    result = await ingest_document(req.title, req.content, req.category, req.tags)
    return IngestTextResponse(
        title=req.title,
        category=req.category,
        chunks=result["chunks"],
        vectors=result["vectors"],
        message=f"Successfully ingested '{req.title}' into the knowledge base.",
    )


@app.post("/api/knowledge/upload-pdf", tags=["Knowledge"])
async def upload_pdf(file: UploadFile = File(...)):
    """Upload and index a PDF policy document into ChromaDB."""
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files allowed")
    content = await file.read()
    from vector_store import ingest_pdf
    result = await ingest_pdf(content, file.filename)
    return {"filename": file.filename, "chunks": result.get("chunks", 0), "vectors": result.get("vectors", 0)}


@app.post("/api/knowledge/search", tags=["Knowledge"])
async def semantic_search(query: str, limit: int = 5):
    """Semantic search over the knowledge base using ChromaDB."""
    from vector_store import search_knowledge
    results = await search_knowledge(query, limit)
    return {"query": query, "results": results, "total": len(results)}


@app.delete("/api/knowledge/{article_id}", tags=["Knowledge"])
async def delete_knowledge(article_id: int, db: Session = Depends(get_db)):
    """Delete a knowledge base article."""
    article = db.query(KBArticle).filter(KBArticle.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    db.delete(article)
    db.commit()
    return {"message": "Article deleted"}


@app.get("/api/knowledge/stats", tags=["Knowledge"])
async def knowledge_stats():
    """Return how many chunks are stored in ChromaDB."""
    from vector_store import get_collection_stats
    return await get_collection_stats()


# ─────────────────────────────────────────────
# ANALYTICS
# ─────────────────────────────────────────────

@app.get("/api/analytics/overview", tags=["Analytics"])
async def analytics_overview(db: Session = Depends(get_db)):
    total      = db.query(Ticket).count()
    open_count = db.query(Ticket).filter(Ticket.status == "open").count()
    resolved   = db.query(Ticket).filter(Ticket.status == "resolved").count()
    critical   = db.query(Ticket).filter(Ticket.priority == "critical").count()
    return {
        "total_tickets":    total,
        "open_tickets":     open_count,
        "resolved_tickets": resolved,
        "critical_tickets": critical,
        "resolution_rate":  round((resolved / total * 100) if total else 0, 1),
    }


@app.get("/api/analytics/tickets", tags=["Analytics"])
async def analytics_tickets(days: int = 7, db: Session = Depends(get_db)):
    from datetime import datetime, timedelta
    from sqlalchemy import func
    end   = datetime.utcnow()
    start = end - timedelta(days=days)
    data  = (
        db.query(
            func.date(Ticket.created_at).label("date"),
            func.count(Ticket.id).label("count"),
            Ticket.status,
        )
        .filter(Ticket.created_at >= start)
        .group_by(func.date(Ticket.created_at), Ticket.status)
        .all()
    )
    return {"data": [{"date": str(d.date), "count": d.count, "status": d.status} for d in data]}


@app.get("/api/analytics/team", tags=["Analytics"])
async def analytics_team(db: Session = Depends(get_db)):
    from sqlalchemy import func
    data = (
        db.query(User.name, func.count(Ticket.id).label("resolved"))
        .join(Ticket, Ticket.assignee_id == User.id)
        .filter(Ticket.status == "resolved")
        .group_by(User.id)
        .all()
    )
    return {"agents": [{"name": d.name, "resolved": d.resolved} for d in data]}


@app.get("/api/analytics/ai-metrics", tags=["Analytics"])
async def analytics_ai_metrics(db: Session = Depends(get_db)):
    total        = db.query(Ticket).count()
    auto_assigned = db.query(Assignment).filter(Assignment.method == "auto").count()
    return {
        "total_classifications": total,
        "auto_assignments":      auto_assigned,
        "auto_assignment_rate":  round((auto_assigned / total * 100) if total else 0, 1),
    }


# ─────────────────────────────────────────────
# USERS
# ─────────────────────────────────────────────

@app.get("/api/users", response_model=List[UserResponse], tags=["Users"])
async def list_users(role: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(User)
    if role: query = query.filter(User.role == role)
    return query.all()


@app.get("/api/users/{user_id}", response_model=UserResponse, tags=["Users"])
async def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@app.put("/api/users/{user_id}", response_model=UserResponse, tags=["Users"])
async def update_user(user_id: int, data: UserUpdate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    for field, value in data.dict(exclude_unset=True).items():
        setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return user


@app.delete("/api/users/{user_id}", tags=["Users"])
async def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"message": "User deleted"}


# ─────────────────────────────────────────────
# DEPARTMENTS
# ─────────────────────────────────────────────

@app.get("/api/departments", tags=["Departments"])
async def list_departments(db: Session = Depends(get_db)):
    return db.query(Department).all()


@app.post("/api/departments", tags=["Departments"])
async def create_department(name: str, manager_id: int, db: Session = Depends(get_db)):
    dept = Department(name=name, manager_id=manager_id)
    db.add(dept)
    db.commit()
    db.refresh(dept)
    return dept


# ─────────────────────────────────────────────
# INCIDENTS
# ─────────────────────────────────────────────

@app.get("/api/incidents", response_model=List[IncidentResponse], tags=["Incidents"])
async def list_incidents(status: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Incident)
    if status: query = query.filter(Incident.status == status)
    return query.order_by(Incident.created_at.desc()).all()


@app.post("/api/incidents", response_model=IncidentResponse, tags=["Incidents"])
async def create_incident(data: IncidentCreate, db: Session = Depends(get_db)):
    incident = Incident(**data.dict())
    db.add(incident)
    db.commit()
    db.refresh(incident)
    return incident


@app.put("/api/incidents/{incident_id}", response_model=IncidentResponse, tags=["Incidents"])
async def update_incident(incident_id: int, status: str, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    incident.status = status
    db.commit()
    db.refresh(incident)
    return incident


# ─────────────────────────────────────────────
# HEALTH
# ─────────────────────────────────────────────

@app.get("/api/health", tags=["System"])
async def health():
    from vector_store import get_collection_stats
    kb_stats = await get_collection_stats()
    return {
        "status":  "healthy",
        "version": "2.0.0",
        "services": {
            "database":    "connected",
            "chromadb":    "connected",
            "groq":        "configured" if config.GROQ_API_KEY else "missing_api_key",
            "groq_model":  config.GROQ_MODEL,
            "kb_chunks":   kb_stats.get("total_chunks", 0),
        },
    }


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)