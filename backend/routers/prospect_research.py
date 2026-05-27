"""
Prospect Research router — Web search + AI analysis for pre-call intelligence.
"""

from fastapi import APIRouter
from models.schemas import (
    ProspectResearchRequest,
    ProspectResearchResponse,
    ResearchResult,
)
from services.claude_service import claude_service
from services.search_service import search_service
from services.firebase_service import firebase_service
from prompts.prospect_research import RESEARCH_ANALYSIS_SYSTEM

router = APIRouter(prefix="/api/research", tags=["Prospect Research"])


@router.post("/", response_model=ProspectResearchResponse)
async def research_prospect(request: ProspectResearchRequest):
    """
    Research a prospect's company using web search + AI analysis.
    """
    # Run web searches
    search_results = await search_service.research_company(request.company_name)

    # Compile all search results into context
    context_parts = []
    raw_results = []

    for category, results in search_results.items():
        context_parts.append(f"\n=== {category.upper()} ===")
        for r in results:
            context_parts.append(f"Source: {r['title']}")
            context_parts.append(f"URL: {r['url']}")
            context_parts.append(f"Content: {r['content']}\n")
            raw_results.append(f"[{r['title']}]({r['url']})")

    search_context = "\n".join(context_parts)

    # Add any user-provided context
    if request.additional_context:
        search_context += f"\n\nAdditional context from user: {request.additional_context}"

    # Analyze with Claude
    try:
        analysis = claude_service.complete_json(
            system_prompt=RESEARCH_ANALYSIS_SYSTEM,
            messages=[
                {
                    "role": "user",
                    "content": (
                        f"Analyze these search results about '{request.company_name}' "
                        f"and provide sales intelligence:\n\n{search_context}"
                    ),
                }
            ],
            max_tokens=2048,
            temperature=0.4,
        )

        result = ResearchResult(
            company_overview=analysis.get("company_overview", ""),
            recent_news=analysis.get("recent_news", []),
            pain_points=analysis.get("pain_points", []),
            key_people=analysis.get("key_people", []),
            competitors=analysis.get("competitors", []),
            opportunities=analysis.get("opportunities", []),
            sources=raw_results,
        )
    except Exception as e:
        print(f"Research analysis error: {e}")
        result = ResearchResult(
            company_overview=f"Research on {request.company_name} is being processed.",
            sources=raw_results,
        )

    # Save research to database
    firebase_service.save_research({
        "company_name": request.company_name,
        "result": result.model_dump(),
    })

    return ProspectResearchResponse(
        result=result,
        raw_search_results=raw_results,
    )
