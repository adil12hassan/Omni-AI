from google import genai
from google.genai import types

from app.core.config import settings
from app.providers.base import AIProvider


class GeminiProvider(AIProvider):

    system_instruction = settings.system_instruction

    def __init__(self):
        self.client = genai.Client(api_key=settings.gemini_api_key)

    async def stream(self, messages):

        contents = []

        system_instruction = self.system_instruction

        for message in messages:

            role = message["role"]
            content = message["content"]

            if role == "system":
                system_instruction += f"\n\nAdditional instruction: {content}"
                continue

            contents.append(
                types.Content(
                    role="model" if role == "assistant" else "user",
                    parts=[types.Part.from_text(text=content)],
                )
            )

        if not contents:
            raise ValueError("No valid user or assistant messages provided.")

        config = types.GenerateContentConfig(system_instruction=system_instruction)

        response_stream = await self.client.aio.models.generate_content_stream(
            model=settings.gemini_model,
            contents=contents,
            config=config,
        )

        async for chunk in response_stream:

            if chunk.text:
                yield chunk.text
