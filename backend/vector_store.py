"""
vector_store.py — ChromaDB ingestion + semantic search
Handles company policy documents and KB articles.
"""
from __future__ import annotations

import hashlib
import logging
import re
from typing import List, Optional

import chromadb
from sentence_transformers import SentenceTransformer

import config

logger = logging.getLogger(__name__)

# ──────────────────────────────────────────────
# SINGLETONS
# ──────────────────────────────────────────────

_embedder: Optional[SentenceTransformer] = None
_chroma_client = None
_collection = None

COLLECTION_NAME = "ticketflow_kb"
CHUNK_SIZE      = 400   # characters per chunk
CHUNK_OVERLAP   = 60    # overlap between chunks (must be < CHUNK_SIZE)


def get_embedder() -> SentenceTransformer:
    global _embedder
    if _embedder is None:
        _embedder = SentenceTransformer("all-MiniLM-L6-v2")
    return _embedder


def get_collection():
    global _chroma_client, _collection
    if _chroma_client is None:
        _chroma_client = chromadb.PersistentClient(path=config.CHROMA_PATH)
        _collection = _chroma_client.get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )
    return _collection


# ──────────────────────────────────────────────
# TEXT CHUNKING
# ──────────────────────────────────────────────

def _chunk_text(text: str, size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP) -> List[str]:
    """Split text into overlapping fixed-size chunks."""
    # Clamp overlap so we always make forward progress
    overlap = min(overlap, size - 1)

    # Clean whitespace
    text = re.sub(r"\n{3,}", "\n\n", text.strip())
    text = re.sub(r" {2,}", " ", text)

    if not text:
        return []

    chunks = []
    start  = 0

    while start < len(text):
        end   = start + size
        chunk = text[start:end]

        # Try to break at sentence/line boundary for cleaner chunks
        if end < len(text):
            for sep in [". ", "\n", ". ", "? ", "! "]:
                pos = chunk.rfind(sep)
                if pos > size // 2:
                    chunk = text[start : start + pos + len(sep)]
                    break

        chunk = chunk.strip()
        if len(chunk) > 50:
            chunks.append(chunk)

        # Always advance by at least (size - overlap) characters
        advance = max(len(chunk) - overlap, size - overlap)
        start  += advance

    return chunks


def _doc_id(title: str, chunk_index: int) -> str:
    """Stable unique ID for a chunk."""
    base = f"{title}__chunk_{chunk_index}"
    return hashlib.md5(base.encode()).hexdigest()


# ──────────────────────────────────────────────
# INGESTION
# ──────────────────────────────────────────────

async def ingest_document(
    title: str,
    content: str,
    category: str,
    tags: Optional[List[str]] = None,
) -> dict:
    """
    Chunk a document, embed each chunk, and upsert into ChromaDB.
    Safe to call multiple times — uses upsert so duplicates are overwritten.
    """
    collection = get_collection()
    embedder   = get_embedder()
    tags       = tags or []

    chunks = _chunk_text(content)
    if not chunks:
        return {"chunks": 0, "vectors": 0}

    ids        = [_doc_id(title, i) for i in range(len(chunks))]
    embeddings = embedder.encode(chunks, show_progress_bar=False).tolist()
    metadatas  = [
        {
            "title":    title,
            "category": category,
            "tags":     ", ".join(tags),
            "chunk":    i,
            "total":    len(chunks),
        }
        for i in range(len(chunks))
    ]

    collection.upsert(
        ids=ids,
        embeddings=embeddings,
        documents=chunks,
        metadatas=metadatas,
    )

    logger.info(f"Ingested '{title}' → {len(chunks)} chunks into ChromaDB")
    return {"chunks": len(chunks), "vectors": len(chunks)}


async def ingest_pdf(content: bytes, filename: str) -> dict:
    """Extract text from a PDF and ingest into ChromaDB."""
    try:
        from pypdf import PdfReader
        from io import BytesIO

        reader = PdfReader(BytesIO(content))
        text   = "\n\n".join(
            page.extract_text() or "" for page in reader.pages
        )
        title    = filename.replace(".pdf", "").replace("_", " ").replace("-", " ").title()
        category = "Policy Document"
        return await ingest_document(title, text, category)
    except Exception as e:
        logger.error(f"PDF ingestion failed for {filename}: {e}")
        return {"chunks": 0, "vectors": 0, "error": str(e)}


# ──────────────────────────────────────────────
# SEARCH
# ──────────────────────────────────────────────

async def search_knowledge(
    query: str,
    limit: int = 5,
    category_filter: Optional[str] = None,
) -> list:
    """
    Semantic search. Returns results with distance scores.
    Lower cosine distance = more relevant (0 = identical, 2 = opposite).
    """
    collection = get_collection()
    embedder   = get_embedder()

    query_vec = embedder.encode(query).tolist()
    total     = collection.count()
    if total == 0:
        return []

    where = {"category": category_filter} if category_filter else None

    try:
        results = collection.query(
            query_embeddings=[query_vec],
            n_results=min(limit, total),
            include=["documents", "metadatas", "distances"],
            where=where,
        )
    except Exception as e:
        logger.error(f"ChromaDB search error: {e}")
        return []

    output = []
    if results["documents"] and results["documents"][0]:
        for doc, meta, dist in zip(
            results["documents"][0],
            results["metadatas"][0],
            results["distances"][0],
        ):
            output.append({
                "content":   doc,
                "title":     meta.get("title", "Knowledge Base"),
                "category":  meta.get("category", ""),
                "distance":  round(dist, 4),
                "relevance": round(1 - dist / 2, 4),
            })

    return output


async def get_collection_stats() -> dict:
    """Return how many documents are stored."""
    try:
        collection = get_collection()
        return {"total_chunks": collection.count(), "collection": COLLECTION_NAME}
    except Exception as e:
        return {"total_chunks": 0, "error": str(e)}