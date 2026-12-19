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
