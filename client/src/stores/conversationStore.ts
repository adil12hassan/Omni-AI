import { create } from 'zustand'
import { conversationService } from '../services/conversationService'
import type { Conversation, Message } from '../types'
import { toast } from 'sonner'

interface ConversationState {
  conversations: Conversation[]; activeConversationId: string | null; messages: Message[]
  loading: boolean; opening: boolean; error: string | null
  fetchConversations: () => Promise<void>; selectConversation: (id: string) => Promise<void>
  newChat: () => void; setActiveId: (id: string) => void; setMessages: (messages: Message[]) => void
  refresh: () => Promise<void>; rename: (id: string, title: string) => Promise<void>; remove: (id: string) => Promise<void>
}
export const useConversationStore = create<ConversationState>((set, get) => ({
  conversations: [], activeConversationId: null, messages: [], loading: false, opening: false, error: null,
  fetchConversations: async () => {
    set({ loading: true, error: null })
    try { set({ conversations: await conversationService.list(), loading: false }) }
    catch (error) { const message = error instanceof Error ? error.message : 'Unable to load conversations.'; set({ loading: false, error: message }); toast.error(message) }
  },
  refresh: async () => { try { set({ conversations: await conversationService.list() }) } catch (error) { toast.error(error instanceof Error ? error.message : 'Could not refresh history.') } },
  selectConversation: async id => {
    set({ activeConversationId: id, opening: true, messages: [], error: null })
    try {
      const result = await conversationService.get(id)
      if (get().activeConversationId === id) set({ messages: result.messages.map((m, i) => ({ ...m, id: m.id || `${id}-${i}` })), opening: false })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to open conversation.'
      if (get().activeConversationId === id) set({ opening: false, error: message })
      toast.error(message)
    }
  },
  newChat: () => set({ activeConversationId: null, messages: [], opening: false, error: null }),
  setActiveId: id => set({ activeConversationId: id }), setMessages: messages => set({ messages }),
  rename: async (id, title) => {
    try { const result = await conversationService.rename(id, title.trim()); set(s => ({ conversations: s.conversations.map(c => c.id === id ? result.conversation : c) })); toast.success('Conversation renamed.') }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Could not rename conversation.'); throw error }
  },
  remove: async id => {
    try { await conversationService.delete(id); set(s => ({ conversations: s.conversations.filter(c => c.id !== id), ...(s.activeConversationId === id ? { activeConversationId: null, messages: [] } : {}) })); toast.success('Conversation deleted.') }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Could not delete conversation.'); throw error }
  },
}))
