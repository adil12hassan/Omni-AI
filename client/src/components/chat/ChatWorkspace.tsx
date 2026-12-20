import { useEffect, useRef } from 'react'
import { ArrowDown, PanelLeft, Sparkles } from 'lucide-react'
import { useConversationStore } from '../../stores/conversationStore'
import { useChatStore } from '../../stores/chatStore'
import { useUIStore } from '../../stores/uiStore'
import { EmptyState } from './EmptyState'
import { MessageList } from './MessageList'
import { ChatInput } from './ChatInput'

export function ChatWorkspace() {
  const messages = useConversationStore(s => s.messages)
  const opening = useConversationStore(s => s.opening)
  const conversationError = useConversationStore(s => s.error)
  const activeId = useConversationStore(s => s.activeConversationId)
  const streaming = useChatStore(s => s.isStreaming)
  const setMobile = useUIStore(s => s.setMobileOpen)
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: streaming ? 'smooth' : 'auto', block: 'end' }) }, [messages, opening, streaming])
  return <div className="chat-workspace"><div className="chat-scroll">
    {!activeId && messages.length === 0 && !opening ? <EmptyState /> : <div className="conversation-content">
      {opening ? <div className="opening-state"><span className="mini-spinner" /> Loading conversation</div> : conversationError ? <div className="conversation-error"><div className="error-mark">!</div><strong>Couldn’t load this conversation</strong><span>{conversationError}</span><button onClick={() => activeId && void useConversationStore.getState().selectConversation(activeId)}>Try again</button></div> : <MessageList messages={messages} />}
      {streaming && messages.length === 0 && <div className="stream-loading"><div className="assistant-orb"><Sparkles size={15} /></div><span className="thinking"><i /><i /><i /></span><span>Thinking</span></div>}
      <div ref={endRef} />
    </div>}
  </div><div className="composer-area"><ChatInput /><div className="composer-note"><Sparkles size={12} /> Omni AI can make mistakes. Check important information.</div></div><button className="mobile-sidebar-fab" onClick={() => setMobile(true)} aria-label="Open conversation sidebar"><PanelLeft size={17} /></button><button className="scroll-bottom" aria-label="Scroll to latest" onClick={() => endRef.current?.scrollIntoView({ behavior: 'smooth' })}><ArrowDown size={15} /></button></div>
}
