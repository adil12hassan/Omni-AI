import json
import logging
from typing import Literal

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.providers.gemini import GeminiProvider
from app.services.chat_service import ChatService
from app.services.title_service import title_service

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


@router.get("/conversations/search")
async def search_conversations(q: str):
    if not q.strip():
        raise HTTPException(status_code=400, detail="Search query cannot be empty.")

    try:
        return ChatService.search_conversations(q.strip())
    except Exception:
        logger.exception("Failed to search conversations")
        raise HTTPException(status_code=500, detail="Unable to search conversations.")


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
            conversation_title = conversation["title"]

        else:
            try:
                conversation_title = await title_service.generate(last_message.content)
            except Exception:
                logger.exception("AI title generation failed")
                conversation_title = ChatService.generate_title(last_message.content)

            conversation = ChatService.create_conversation(title=conversation_title)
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

        initial_event = {
            "conversation_id": conversation_id,
            "title": conversation_title,
        }
        yield f"data: {json.dumps(initial_event)}\n\n"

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


class RenameRequest(BaseModel):
    title: str = Field(min_length=1, max_length=100)


@router.patch("/conversations/{conversation_id}")
async def rename_conversation(conversation_id: str, request: RenameRequest):
    try:
        conversation = ChatService.rename_conversation(
            conversation_id, request.title.strip()
        )

        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found.")

        return {
            "message": "Conversation renamed successfully.",
            "conversation": conversation,
        }

    except HTTPException:
        raise
    except Exception:
        logger.exception("Failed to rename conversation")
        raise HTTPException(status_code=500, detail="Unable to rename conversation.")


@router.delete("/conversations/{conversation_id}")
async def delete_conversation(conversation_id: str):
    try:
        conversation = ChatService.delete_conversation(conversation_id)

        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found.")

        return {
            "message": "Conversation deleted successfully.",
            "conversation_id": conversation_id,
        }

    except HTTPException:
        raise
    except Exception:
        logger.exception("Failed to delete conversation")
        raise HTTPException(status_code=500, detail="Unable to delete conversation.")
