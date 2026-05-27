"""
Objection Handler router — AI-powered sales objection responses.
"""

from fastapi import APIRouter
from models.schemas import (
    ObjectionRequest,
    ObjectionResponse,
    ObjectionCategory,
)
from services.claude_service import claude_service
from prompts.objection_handler import OBJECTION_HANDLER_SYSTEM

router = APIRouter(prefix="/api/objections", tags=["Objection Handler"])


@router.post("/handle", response_model=ObjectionResponse)
async def handle_objection(request: ObjectionRequest):
    """Get AI-powered response to a sales objection."""

    context_parts = [f'The prospect said: "{request.objection}"']
    if request.category:
        context_parts.append(f"Objection category hint: {request.category.value}")
    if request.context:
        context_parts.append(f"Deal context: {request.context}")
    if request.prospect_info:
        context_parts.append(f"Prospect info: {request.prospect_info}")

    user_message = "\n".join(context_parts)

    try:
        result = claude_service.complete_json(
            system_prompt=OBJECTION_HANDLER_SYSTEM,
            messages=[
                {
                    "role": "user",
                    "content": f"Handle this sales objection:\n\n{user_message}",
                }
            ],
            max_tokens=1500,
            temperature=0.6,
        )

        category_str = result.get("category", "other")
        try:
            category = ObjectionCategory(category_str)
        except ValueError:
            category = ObjectionCategory.OTHER

        return ObjectionResponse(
            category=category,
            strategy=result.get("strategy", ""),
            recommended_response=result.get("recommended_response", ""),
            alternative_responses=result.get("alternative_responses", []),
            supporting_points=result.get("supporting_points", []),
            follow_up_question=result.get("follow_up_question", ""),
            confidence=result.get("confidence", 75),
        )

    except Exception as e:
        print(f"Objection handler error: {e}")
        return ObjectionResponse(
            category=request.category or ObjectionCategory.OTHER,
            strategy="Acknowledge and explore",
            recommended_response="I understand your concern. Could you tell me more about what's driving that?",
            alternative_responses=[],
            supporting_points=[],
            follow_up_question="What would need to change for this to be a good fit?",
            confidence=50,
        )


@router.get("/categories")
async def list_categories():
    """List all objection categories with example phrases."""
    return {
        "categories": [
            {
                "id": "price",
                "label": "Too Expensive",
                "examples": [
                    "It's too expensive",
                    "We don't have the budget",
                    "Your competitor is cheaper",
                ],
            },
            {
                "id": "timing",
                "label": "Not the Right Time",
                "examples": [
                    "Not right now",
                    "Maybe next quarter",
                    "We're too busy",
                ],
            },
            {
                "id": "competition",
                "label": "Using a Competitor",
                "examples": [
                    "We already use X",
                    "We're happy with our current solution",
                    "Why should we switch?",
                ],
            },
            {
                "id": "authority",
                "label": "Not the Decision Maker",
                "examples": [
                    "I need to talk to my boss",
                    "This isn't my decision",
                    "Let me check with the team",
                ],
            },
            {
                "id": "need",
                "label": "Don't See the Need",
                "examples": [
                    "We don't need this",
                    "We're fine as is",
                    "I don't see how this helps us",
                ],
            },
            {
                "id": "trust",
                "label": "Trust / Risk Concerns",
                "examples": [
                    "I've never heard of you",
                    "This seems risky",
                    "Can you guarantee results?",
                ],
            },
        ]
    }
