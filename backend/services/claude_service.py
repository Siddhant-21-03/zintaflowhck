"""
Claude AI service — wraps the Anthropic SDK for structured and streaming completions.
"""

import json
import anthropic
from config import settings


class ClaudeService:
    """Handles all interactions with the Claude API."""

    def __init__(self):
        self.client = None
        if settings.has_claude:
            self.client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        self.model = settings.CLAUDE_MODEL

    def _ensure_client(self):
        if not self.client:
            raise RuntimeError(
                "Claude API key not configured. Set ANTHROPIC_API_KEY in .env"
            )

    def complete(
        self,
        system_prompt: str,
        messages: list[dict],
        max_tokens: int = 2048,
        temperature: float = 0.7,
    ) -> str:
        """Send a completion request and return the text response."""
        self._ensure_client()

        response = self.client.messages.create(
            model=self.model,
            max_tokens=max_tokens,
            temperature=temperature,
            system=system_prompt,
            messages=messages,
        )

        return response.content[0].text

    def complete_json(
        self,
        system_prompt: str,
        messages: list[dict],
        max_tokens: int = 4096,
        temperature: float = 0.4,
    ) -> dict:
        """
        Send a completion request and parse the response as JSON.
        The system prompt should instruct Claude to respond with valid JSON.
        """
        self._ensure_client()

        # Add JSON instruction to system prompt
        json_system = (
            system_prompt
            + "\n\nIMPORTANT: You must respond with valid JSON only. "
            "No markdown code fences, no extra text. Just raw JSON."
        )

        response = self.client.messages.create(
            model=self.model,
            max_tokens=max_tokens,
            temperature=temperature,
            system=json_system,
            messages=messages,
        )

        text = response.content[0].text.strip()

        # Strip markdown code fences if present
        if text.startswith("```"):
            lines = text.split("\n")
            # Remove first and last lines (```json and ```)
            text = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])
            text = text.strip()

        return json.loads(text)

    def chat_with_history(
        self,
        system_prompt: str,
        messages: list[dict],
        max_tokens: int = 1024,
        temperature: float = 0.7,
    ) -> str:
        """
        Conversational completion with message history.
        Messages should alternate between 'user' and 'assistant' roles.
        """
        self._ensure_client()

        # Ensure messages are properly formatted
        formatted = []
        for msg in messages:
            formatted.append({
                "role": msg.get("role", "user"),
                "content": msg.get("content", ""),
            })

        response = self.client.messages.create(
            model=self.model,
            max_tokens=max_tokens,
            temperature=temperature,
            system=system_prompt,
            messages=formatted,
        )

        return response.content[0].text


# Singleton instance
claude_service = ClaudeService()
