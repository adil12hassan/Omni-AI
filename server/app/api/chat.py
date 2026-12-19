import json
import logging

from typing import Literal

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.providers.gemini import GeminiProvider
from app.services.chat_service import ChatService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/chat", tags=["Chat"])
provider = GeminiProvider()


class Message(BaseModel):
    role: Literal["user"]
    content: str = Field(min_length=1)


class ChatRequest(BaseModel):
    conversation_id: str | None = None
    messages: list[Message] = Field(min_length=1)


# Retrieve all conversations
@router.get("/conversations")
async def get_conversations():
    try:
        return ChatService.get_conversations()
    except Exception:
        logger.exception("Failed to retrieve conversations")
        raise HTTPException(status_code=500, detail="Unable to retrieve conversations.")


# Retrieve one conversation with its messages
@router.get("/conversations/{conversation_id}")
async def get_conversation(conversation_id: str):
    try:
        conversation = ChatService.get_conversation(conversation_id)

        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found.")

        messages = ChatService.get_messages(conversation_id)

        return {"conversation": conversation, "messages": messages}

    except HTTPException:
        raise
    except Exception:
        logger.exception("Failed to retrieve conversation")
        raise HTTPException(status_code=500, detail="Unable to retrieve conversation.")


# Stream AI response
@router.post("/stream")
async def chat_stream(request: ChatRequest):

    last_message = request.messages[-1]

    try:
        conversation_id = request.conversation_id

        if conversation_id:
            conversation = ChatService.get_conversation(conversation_id)

            if not conversation:
                raise HTTPException(status_code=404, detail="Conversation not found.")

            history = ChatService.get_messages(conversation_id)

        else:
            conversation = ChatService.create_conversation(
                title=last_message.content[:60]
            )
            conversation_id = conversation["id"]
            history = []

    except HTTPException:
        raise
    except Exception:
        logger.exception("Conversation preparation failed")
        raise HTTPException(status_code=500, detail="Unable to prepare conversation.")

    # Build context from stored history
    messages = [
        {"role": message["role"], "content": message["content"]}
        for message in history
        if message["role"] in ("user", "assistant")
    ]

    messages.append({"role": "user", "content": last_message.content})

    try:
        ChatService.save_message(conversation_id, "user", last_message.content)
    except Exception:
        logger.exception("Failed to save user message")
        raise HTTPException(status_code=500, detail="Unable to save message.")

    async def generate():

        yield f"data: {json.dumps({'conversation_id': conversation_id})}\n\n"

        response_text = ""

        try:
            async for chunk in provider.stream(messages):
                response_text += chunk

                yield f"data: {json.dumps({'text': chunk})}\n\n"

            if response_text:
                ChatService.save_message(conversation_id, "assistant", response_text)

            yield "data: [DONE]\n\n"

        except Exception:
            logger.exception("AI streaming failed")

            yield f"data: {json.dumps({'error': 'AI response failed.'})}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
