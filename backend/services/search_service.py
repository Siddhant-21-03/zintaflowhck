"""
Web search service — integrates with Tavily API for real-time prospect research.
Falls back to mock data when no API key is configured.
"""

import httpx
from config import settings


class SearchService:
    """Handles web search queries via Tavily API."""

    TAVILY_SEARCH_URL = "https://api.tavily.com/search"

    def __init__(self):
        self.api_key = settings.TAVILY_API_KEY

    async def search(
        self,
        query: str,
        max_results: int = 5,
        search_depth: str = "advanced",
    ) -> list[dict]:
        """
        Search the web for information.
        Returns a list of results with title, url, and content.
        """
        if not self.api_key:
            return self._mock_results(query)

        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                response = await client.post(
                    self.TAVILY_SEARCH_URL,
                    json={
                        "api_key": self.api_key,
                        "query": query,
                        "max_results": max_results,
                        "search_depth": search_depth,
                        "include_answer": True,
                    },
                )
                response.raise_for_status()
                data = response.json()

                results = []
                for r in data.get("results", []):
                    results.append({
                        "title": r.get("title", ""),
                        "url": r.get("url", ""),
                        "content": r.get("content", ""),
                    })

                # Include the AI-generated answer if available
                if data.get("answer"):
                    results.insert(0, {
                        "title": "AI Summary",
                        "url": "",
                        "content": data["answer"],
                    })

                return results
            except Exception as e:
                print(f"Search error: {e}")
                return self._mock_results(query)

    async def research_company(self, company_name: str) -> dict:
        """
        Perform comprehensive research on a company.
        Runs multiple targeted searches and aggregates results.
        """
        queries = [
            f"{company_name} company overview products services",
            f"{company_name} recent news announcements 2024 2025",
            f"{company_name} challenges pain points industry trends",
        ]

        all_results = {}
        for i, query in enumerate(queries):
            category = ["overview", "news", "challenges"][i]
            all_results[category] = await self.search(query, max_results=3)

        return all_results

    def _mock_results(self, query: str) -> list[dict]:
        """Fallback mock data when no API key is configured."""
        return [
            {
                "title": f"Search result for: {query}",
                "url": "https://example.com",
                "content": (
                    f"This is a simulated search result for '{query}'. "
                    "Configure TAVILY_API_KEY in .env for live search results. "
                    "The company appears to be a growing enterprise in their sector "
                    "with recent expansion plans and a focus on digital transformation."
                ),
            },
            {
                "title": f"Industry analysis: {query}",
                "url": "https://example.com/analysis",
                "content": (
                    "Recent industry reports suggest increasing demand for "
                    "automation and AI-driven solutions in this sector. "
                    "Key pain points include operational efficiency, "
                    "customer retention, and scaling challenges."
                ),
            },
        ]


# Singleton instance
search_service = SearchService()
