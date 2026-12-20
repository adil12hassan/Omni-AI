from app.database.supabase import supabase


class ChatService:

    @staticmethod
    def create_conversation(title: str = "New Chat"):
        result = supabase.table("conversations").insert({"title": title}).execute()
        return result.data[0]

    @staticmethod
    def save_message(conversation_id: str, role: str, content: str):
        result = (
            supabase.table("messages")
            .insert(
                {"conversation_id": conversation_id, "role": role, "content": content}
            )
            .execute()
        )
        return result.data[0]

    @staticmethod
    def get_conversations():
        result = (
            supabase.table("conversations")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )
        return result.data

    @staticmethod
    def get_messages(conversation_id: str):
        result = (
            supabase.table("messages")
            .select("*")
            .eq("conversation_id", conversation_id)
            .order("created_at", desc=False)
            .execute()
        )
        return result.data

    @staticmethod
    def get_conversation(conversation_id: str):
        result = (
            supabase.table("conversations")
            .select("*")
            .eq("id", conversation_id)
            .limit(1)
            .execute()
        )
        return result.data[0] if result.data else None

    @staticmethod
    def rename_conversation(conversation_id: str, title: str):
        result = (
            supabase.table("conversations")
            .update({"title": title})
            .eq("id", conversation_id)
            .execute()
        )
        return result.data[0] if result.data else None

    @staticmethod
    def delete_conversation(conversation_id: str):
        result = (
            supabase.table("conversations").delete().eq("id", conversation_id).execute()
        )
        return result.data[0] if result.data else None

    @staticmethod
    def generate_title(prompt: str) -> str:
        title = " ".join(prompt.strip().split())

        if len(title) > 60:
            title = title[:57].rsplit(" ", 1)[0] + "..."

        return title or "New Chat"

    @staticmethod
    def search_conversations(query: str):
        conversations = (
            supabase.table("conversations")
            .select("*")
            .ilike("title", f"%{query}%")
            .execute()
        ).data

        messages = (
            supabase.table("messages")
            .select("conversation_id")
            .ilike("content", f"%{query}%")
            .execute()
        ).data

        conversation_ids = {message["conversation_id"] for message in messages}

        conversation_ids.update(conversation["id"] for conversation in conversations)

        if not conversation_ids:
            return []

        result = (
            supabase.table("conversations")
            .select("*")
            .in_("id", list(conversation_ids))
            .order("created_at", desc=True)
            .execute()
        )

        return result.data
