export type Role = 'user' | 'assistant'
export interface Conversation { id: string; title: string; created_at: string }
export interface Message { id: string; role: Role; content: string; created_at?: string }
export interface ConversationDetail { conversation: Conversation; messages: Message[] }
export interface StreamEvent { conversation_id?: string; title?: string; text?: string; error?: string }
