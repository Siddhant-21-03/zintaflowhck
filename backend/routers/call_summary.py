"""
Call Summary router — Processes sales call transcripts into CRM-ready notes.
"""

from fastapi import APIRouter
from models.schemas import (
    CallSummaryRequest,
    CallSummaryResponse,
    DealStage,
)
from services.claude_service import claude_service
from services.firebase_service import firebase_service
from prompts.call_summary import CALL_SUMMARY_SYSTEM

router = APIRouter(prefix="/api/calls", tags=["Call Summary"])


@router.post("/summarize", response_model=CallSummaryResponse)
async def summarize_call(request: CallSummaryRequest):
    """Process a call transcript and extract structured notes."""

    user_message = f"Call Transcript:\n\n{request.transcript}"
    if request.deal_context:
        user_message += f"\n\nDeal Context:\n{request.deal_context}"

    try:
        result = claude_service.complete_json(
            system_prompt=CALL_SUMMARY_SYSTEM,
            messages=[
                {
                    "role": "user",
                    "content": user_message,
                }
            ],
            max_tokens=3000,
            temperature=0.3,
        )

        deal_stage_str = result.get("deal_stage", "prospecting")
        try:
            deal_stage = DealStage(deal_stage_str)
        except ValueError:
            deal_stage = DealStage.PROSPECTING

        response = CallSummaryResponse(
            summary=result.get("summary", ""),
            key_points=result.get("key_points", []),
            pain_points=result.get("pain_points", []),
            next_steps=result.get("next_steps", []),
            deal_stage=deal_stage,
            sentiment=result.get("sentiment", "neutral"),
            crm_notes=result.get("crm_notes", ""),
            action_items=result.get("action_items", []),
        )

    except Exception as e:
        print(f"Call summary error: {e}")
        response = CallSummaryResponse(
            summary="Error processing transcript. Please check API configuration.",
            crm_notes="Error — see summary.",
        )

    # Save to database
    firebase_service.save_call_summary({
        "summary": response.summary,
        "deal_stage": response.deal_stage.value,
        "sentiment": response.sentiment,
        "key_points": response.key_points,
        "next_steps": response.next_steps,
    })

    return response


@router.get("/")
async def list_summaries():
    """List all saved call summaries."""
    summaries = firebase_service.get_call_summaries()
    return {"summaries": summaries}
