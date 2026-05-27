"""
Sales Intelligence Bot — FastAPI Backend
An AI-powered assistant that helps sales teams close deals faster.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from services.firebase_service import firebase_service

# ─── App setup ────────────────────────────────────────────────────────────────

app = FastAPI(
    title="Sales Intelligence Bot API",
    description="AI-powered sales assistant for lead qualification, prospect research, outreach, objection handling, and call summaries.",
    version="1.0.0",
)

# CORS — allow the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Register routers ────────────────────────────────────────────────────────

from routers import lead_qualifier, prospect_research, outreach, objection_handler, call_summary

app.include_router(lead_qualifier.router)
app.include_router(prospect_research.router)
app.include_router(outreach.router)
app.include_router(objection_handler.router)
app.include_router(call_summary.router)

# ─── Health & stats endpoints ────────────────────────────────────────────────


@app.get("/")
async def root():
    return {
        "name": "Sales Intelligence Bot API",
        "version": "1.0.0",
        "status": "running",
        "services": {
            "claude": "configured" if settings.has_claude else "not configured",
            "search": "configured" if settings.has_tavily else "mock mode",
            "database": "firebase" if settings.has_firebase else "in-memory",
        },
    }


@app.get("/api/health")
async def health_check():
    return {"status": "healthy"}


@app.get("/api/stats")
async def get_stats():
    """Dashboard statistics."""
    return firebase_service.get_stats()


# ─── Run with uvicorn ────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=True,
    )
