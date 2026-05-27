"""
Lead Qualifier router — Conversational AI that scores leads using BANT.
"""

from fastapi import APIRouter
from models.schemas import (
    LeadQualifyRequest,
    LeadQualifyResponse,
    BANTScore,
    LeadStatus,
)
from services.claude_service import claude_service
from services.firebase_service import firebase_service
from prompts.lead_qualifier import LEAD_QUALIFIER_SYSTEM, BANT_SCORING_SYSTEM

router = APIRouter(prefix="/api/leads", tags=["Lead Qualifier"])


@router.post("/qualify", response_model=LeadQualifyResponse)
async def qualify_lead(request: LeadQualifyRequest):
    """
    Continue a lead qualification conversation.
    Returns the AI's next reply plus an updated BANT score.
    """
    # Build messages for Claude
    messages = [{"role": m.role, "content": m.content} for m in request.messages]

    # Get conversational reply
    reply = claude_service.chat_with_history(
        system_prompt=LEAD_QUALIFIER_SYSTEM,
        messages=messages,
        max_tokens=512,
        temperature=0.7,
    )

    # Score the conversation if we have enough context (3+ exchanges)
    bant_score = None
    status = LeadStatus.UNQUALIFIED
    qualification_complete = False
    summary = None

    if len(messages) >= 4:  # At least 2 back-and-forth exchanges
        # Build scoring prompt
        conversation_text = "\n".join(
            f"{'Prospect' if m['role'] == 'user' else 'Sales AI'}: {m['content']}"
            for m in messages
        )
        conversation_text += f"\nSales AI: {reply}"

        try:
            score_data = claude_service.complete_json(
                system_prompt=BANT_SCORING_SYSTEM,
                messages=[
                    {
                        "role": "user",
                        "content": f"Score this sales conversation:\n\n{conversation_text}",
                    }
                ],
                max_tokens=512,
                temperature=0.2,
            )

            bant_score = BANTScore(
                budget=score_data.get("budget", 0),
                authority=score_data.get("authority", 0),
                need=score_data.get("need", 0),
                timeline=score_data.get("timeline", 0),
                overall=score_data.get("overall", 0),
            )

            status_str = score_data.get("status", "unqualified")
            try:
                status = LeadStatus(status_str)
            except ValueError:
                status = LeadStatus.UNQUALIFIED

            qualification_complete = score_data.get("qualification_complete", False)
            summary = score_data.get("summary", "")

        except Exception as e:
            print(f"BANT scoring error: {e}")

    return LeadQualifyResponse(
        reply=reply,
        bant_score=bant_score,
        status=status,
        qualification_complete=qualification_complete,
        summary=summary,
    )


@router.post("/save")
async def save_lead(data: dict):
    """Save a qualified lead to the database."""
    doc_id = firebase_service.save_lead(data)
    return {"id": doc_id, "message": "Lead saved successfully"}


@router.get("/")
async def list_leads():
    """List all saved leads."""
    leads = firebase_service.get_leads()
    return {"leads": leads}
