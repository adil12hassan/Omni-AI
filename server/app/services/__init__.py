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
    def get_messages(conversation_id: str):
        result = (
            supabase.table("messages")
            .select("*")
            .eq("conversation_id", conversation_id)
            .order("created_at")
            .execute()
        )
        return result.data
