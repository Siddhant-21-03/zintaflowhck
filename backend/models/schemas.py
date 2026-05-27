"""
Pydantic schemas for all API request/response models.
"""

from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum


# ─── Enums ────────────────────────────────────────────────────────────────────

class LeadStatus(str, Enum):
    HOT = "hot"
    WARM = "warm"
    COLD = "cold"
    UNQUALIFIED = "unqualified"


class DealStage(str, Enum):
    PROSPECTING = "prospecting"
    QUALIFICATION = "qualification"
    NEEDS_ANALYSIS = "needs_analysis"
    PROPOSAL = "proposal"
    NEGOTIATION = "negotiation"
    CLOSED_WON = "closed_won"
    CLOSED_LOST = "closed_lost"


class EmailTone(str, Enum):
    FORMAL = "formal"
    CASUAL = "casual"
    CHALLENGER = "challenger"
    CONSULTATIVE = "consultative"


class ObjectionCategory(str, Enum):
    PRICE = "price"
    TIMING = "timing"
    COMPETITION = "competition"
    AUTHORITY = "authority"
    NEED = "need"
    TRUST = "trust"
    OTHER = "other"


# ─── Chat Messages ───────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str = Field(..., description="'user' or 'assistant'")
    content: str


# ─── Lead Qualifier ──────────────────────────────────────────────────────────

class LeadQualifyRequest(BaseModel):
    messages: list[ChatMessage] = Field(..., description="Conversation history")
    lead_name: Optional[str] = None
    company: Optional[str] = None


class BANTScore(BaseModel):
    budget: int = Field(0, ge=0, le=100, description="Budget score 0-100")
    authority: int = Field(0, ge=0, le=100, description="Authority score 0-100")
    need: int = Field(0, ge=0, le=100, description="Need score 0-100")
    timeline: int = Field(0, ge=0, le=100, description="Timeline score 0-100")
    overall: int = Field(0, ge=0, le=100, description="Overall qualification score")


class LeadQualifyResponse(BaseModel):
    reply: str
    bant_score: Optional[BANTScore] = None
    status: LeadStatus = LeadStatus.UNQUALIFIED
    qualification_complete: bool = False
    summary: Optional[str] = None


# ─── Prospect Research ───────────────────────────────────────────────────────

class ProspectResearchRequest(BaseModel):
    company_name: str
    additional_context: Optional[str] = None


class ResearchResult(BaseModel):
    company_overview: str = ""
    recent_news: list[str] = Field(default_factory=list)
    pain_points: list[str] = Field(default_factory=list)
    key_people: list[str] = Field(default_factory=list)
    competitors: list[str] = Field(default_factory=list)
    opportunities: list[str] = Field(default_factory=list)
    sources: list[str] = Field(default_factory=list)


class ProspectResearchResponse(BaseModel):
    result: ResearchResult
    raw_search_results: Optional[list[str]] = None


# ─── Outreach Generator ─────────────────────────────────────────────────────

class OutreachRequest(BaseModel):
    prospect_name: str
    company: str
    role: Optional[str] = None
    context: Optional[str] = Field(None, description="Known pain points, research notes, etc.")
    product_description: Optional[str] = None
    tone: EmailTone = EmailTone.CONSULTATIVE
    is_followup: bool = False
    previous_email: Optional[str] = None


class GeneratedEmail(BaseModel):
    subject: str
    body: str
    call_to_action: str
    personalization_notes: str = ""


class OutreachResponse(BaseModel):
    email: GeneratedEmail
    alternative_subjects: list[str] = Field(default_factory=list)


# ─── Objection Handler ──────────────────────────────────────────────────────

class ObjectionRequest(BaseModel):
    objection: str
    category: Optional[ObjectionCategory] = None
    context: Optional[str] = Field(None, description="Deal context, product info, etc.")
    prospect_info: Optional[str] = None


class ObjectionResponse(BaseModel):
    category: ObjectionCategory
    strategy: str
    recommended_response: str
    alternative_responses: list[str] = Field(default_factory=list)
    supporting_points: list[str] = Field(default_factory=list)
    follow_up_question: str = ""
    confidence: int = Field(80, ge=0, le=100)


# ─── Call Summary ────────────────────────────────────────────────────────────

class CallSummaryRequest(BaseModel):
    transcript: str
    deal_context: Optional[str] = None


class CallSummaryResponse(BaseModel):
    summary: str
    key_points: list[str] = Field(default_factory=list)
    pain_points: list[str] = Field(default_factory=list)
    next_steps: list[str] = Field(default_factory=list)
    deal_stage: DealStage = DealStage.PROSPECTING
    sentiment: str = "neutral"
    crm_notes: str = ""
    action_items: list[str] = Field(default_factory=list)
