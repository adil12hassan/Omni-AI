import { create } from 'zustand'
import { streamChat } from '../services/chatService'
import { useConversationStore } from './conversationStore'
import type { Message } from '../types'
import { toast } from 'sonner'

interface ChatState { isStreaming: boolean; streamText: string; controller: AbortController | null; sendMessage: (content: string) => Promise<void>; stop: () => void }
const id = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`
export const useChatStore = create<ChatState>((set, get) => ({
  isStreaming: false, streamText: '', controller: null,
  stop: () => { get().controller?.abort(); set({ isStreaming: false, controller: null }) },
  sendMessage: async content => {
    if (get().isStreaming || !content.trim()) return
    const conversation = useConversationStore.getState()
    const conversationId = conversation.activeConversationId
    const userMessage: Message = { id: id(), role: 'user', content: content.trim() }
    const assistantId = id()
    let targetConversationId = conversationId
    conversation.setMessages([...conversation.messages, userMessage])
    const controller = new AbortController()
    set({ isStreaming: true, streamText: '', controller })
    let receivedText = ''
    try {
      await streamChat(conversationId, content.trim(), controller.signal, event => {
        if (event.conversation_id) targetConversationId = event.conversation_id
        if (event.conversation_id && !conversationId) {
          if (!useConversationStore.getState().activeConversationId) {
            useConversationStore.getState().setActiveId(event.conversation_id)
            if (event.title) useConversationStore.setState(s => ({ conversations: [{ id: event.conversation_id!, title: event.title!, created_at: new Date().toISOString() }, ...s.conversations.filter(c => c.id !== event.conversation_id)] }))
          }
        }
        if (event.error) throw new Error(event.error)
        if (event.text) {
          receivedText += event.text
          set({ streamText: receivedText })
          const current = useConversationStore.getState()
          if (current.activeConversationId === targetConversationId) current.setMessages([...current.messages.filter(m => m.id !== assistantId), { id: assistantId, role: 'assistant', content: receivedText }])
        }
      })
      if (!receivedText) throw new Error('The assistant returned an empty response. Please try again.')
      await useConversationStore.getState().refresh()
    } catch (error) {
      if (!controller.signal.aborted) {
        const message = error instanceof Error ? error.message : 'The response could not be completed.'
        if (receivedText) useConversationStore.getState().setMessages(useConversationStore.getState().messages.map(m => m.id === assistantId ? { ...m, content: `${m.content}\n\n*Response interrupted: ${message}*` } : m))
        toast.error(message)
      }
    } finally { set({ isStreaming: false, streamText: '', controller: null }) }
  },
}))
