import { request } from './api'
import type { Conversation, ConversationDetail } from '../types'

export const conversationService = {
  list: () => request<Conversation[]>('/api/chat/conversations'),
  get: (id: string) => request<ConversationDetail>(`/api/chat/conversations/${encodeURIComponent(id)}`),
  search: (query: string) => request<Conversation[]>(`/api/chat/conversations/search?q=${encodeURIComponent(query)}`),
  rename: (id: string, title: string) => request<{ conversation: Conversation }>(`/api/chat/conversations/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ title }) }),
  delete: (id: string) => request<{ conversation_id: string }>(`/api/chat/conversations/${encodeURIComponent(id)}`, { method: 'DELETE' }),
}
