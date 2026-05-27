"""
Outreach Generator router — Personalized cold emails and follow-ups.
"""

from fastapi import APIRouter
from models.schemas import (
    OutreachRequest,
    OutreachResponse,
    GeneratedEmail,
)
from services.claude_service import claude_service
from services.firebase_service import firebase_service
from prompts.outreach import OUTREACH_SYSTEM, FOLLOWUP_SYSTEM

router = APIRouter(prefix="/api/outreach", tags=["Outreach Generator"])


@router.post("/generate", response_model=OutreachResponse)
async def generate_outreach(request: OutreachRequest):
    """Generate a personalized cold email or follow-up."""

    # Choose the right prompt
    system_prompt = FOLLOWUP_SYSTEM if request.is_followup else OUTREACH_SYSTEM

    # Build the user message with all context
    context_parts = [
        f"Prospect Name: {request.prospect_name}",
        f"Company: {request.company}",
    ]
    if request.role:
        context_parts.append(f"Role: {request.role}")
    if request.context:
        context_parts.append(f"Context / Research Notes: {request.context}")
    if request.product_description:
        context_parts.append(f"Our Product: {request.product_description}")
    context_parts.append(f"Desired Tone: {request.tone.value}")

    if request.is_followup and request.previous_email:
        context_parts.append(f"\nPrevious Email (no reply received):\n{request.previous_email}")

    user_message = "\n".join(context_parts)

    try:
        result = claude_service.complete_json(
            system_prompt=system_prompt,
            messages=[
                {
                    "role": "user",
                    "content": f"Generate a {'follow-up' if request.is_followup else 'cold'} email for this prospect:\n\n{user_message}",
                }
            ],
            max_tokens=1500,
            temperature=0.7,
        )

        email = GeneratedEmail(
            subject=result.get("subject", ""),
            body=result.get("body", ""),
            call_to_action=result.get("call_to_action", ""),
            personalization_notes=result.get("personalization_notes", ""),
        )

        alternative_subjects = result.get("alternative_subjects", [])

    except Exception as e:
        print(f"Outreach generation error: {e}")
        email = GeneratedEmail(
            subject="Let's connect",
            body="Error generating email. Please check API key configuration.",
            call_to_action="",
            personalization_notes="",
        )
        alternative_subjects = []

    # Save to database
    firebase_service.save_email({
        "prospect_name": request.prospect_name,
        "company": request.company,
        "subject": email.subject,
        "body": email.body,
        "tone": request.tone.value,
        "is_followup": request.is_followup,
    })

    return OutreachResponse(
        email=email,
        alternative_subjects=alternative_subjects,
    )
