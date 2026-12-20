from google import genai

from app.core.config import settings


class TitleService:

    def __init__(self):
        self.client = genai.Client(api_key=settings.gemini_api_key)

    async def generate(self, prompt: str) -> str:
        response = await self.client.aio.models.generate_content(
            model=settings.gemini_model,
            contents=(
                "Generate a concise conversation title from this message. "
                "Maximum 6 words. Return only the title.\n\n"
                f"Message: {prompt}"
            ),
        )

        title = (response.text or "").strip().strip("\"'")
        return title[:100] or "New Chat"


title_service = TitleService()
