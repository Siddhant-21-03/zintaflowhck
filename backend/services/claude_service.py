"""
Gemini AI service — wraps the Google Generative AI SDK for structured and conversational completions.
Drop-in replacement for the previous Claude service — same interface, different backend.
"""

import json
from google import genai
from config import settings


class ClaudeService:
    """Handles all interactions with the Gemini API.
    Keeps the class name as ClaudeService for backward compatibility with routers."""

    def __init__(self):
        self.client = None
        if settings.has_gemini:
            self.client = genai.Client(api_key=settings.GOOGLE_API_KEY)
        self.model = settings.GEMINI_MODEL

    def _ensure_client(self):
        if not self.client:
            raise RuntimeError(
                "Google API key not configured. Set GOOGLE_API_KEY in .env"
            )

    def _build_contents(self, system_prompt: str, messages: list[dict]) -> str:
        """Build a single prompt string from system prompt + message history for Gemini."""
        parts = []
        for msg in messages:
            role = msg.get("role", "user")
            content = msg.get("content", "")
            if role == "user":
                parts.append(f"User: {content}")
            else:
                parts.append(f"Assistant: {content}")
        return "\n\n".join(parts)

    def complete(
        self,
        system_prompt: str,
        messages: list[dict],
        max_tokens: int = 2048,
        temperature: float = 0.7,
    ) -> str:
        """Send a completion request and return the text response."""
        self._ensure_client()

        contents = self._build_contents(system_prompt, messages)

        response = self.client.models.generate_content(
            model=self.model,
            contents=contents,
            config=genai.types.GenerateContentConfig(
                system_instruction=system_prompt,
                max_output_tokens=max_tokens,
                temperature=temperature,
            ),
        )

        return response.text

    def complete_json(
        self,
        system_prompt: str,
        messages: list[dict],
        max_tokens: int = 4096,
        temperature: float = 0.4,
    ) -> dict:
        """
        Send a completion request and parse the response as JSON.
        The system prompt should instruct the model to respond with valid JSON.
        """
        self._ensure_client()

        json_system = (
            system_prompt
            + "\n\nIMPORTANT: You must respond with valid JSON only. "
            "No markdown code fences, no extra text. Just raw JSON."
        )

        contents = self._build_contents(json_system, messages)

        response = self.client.models.generate_content(
            model=self.model,
            contents=contents,
            config=genai.types.GenerateContentConfig(
                system_instruction=json_system,
                max_output_tokens=max_tokens,
                temperature=temperature,
            ),
        )

        text = response.text.strip()

        # Strip markdown code fences if present
        if text.startswith("```"):
            lines = text.split("\n")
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

        # Build Gemini content parts from conversation history
        contents = []
        for msg in messages:
            role = msg.get("role", "user")
            content = msg.get("content", "")
            # Gemini uses "user" and "model" roles
            gemini_role = "user" if role == "user" else "model"
            contents.append(
                genai.types.Content(
                    role=gemini_role,
                    parts=[genai.types.Part(text=content)],
                )
            )

        response = self.client.models.generate_content(
            model=self.model,
            contents=contents,
            config=genai.types.GenerateContentConfig(
                system_instruction=system_prompt,
                max_output_tokens=max_tokens,
                temperature=temperature,
            ),
        )

        return response.text


# Singleton instance
claude_service = ClaudeService()
