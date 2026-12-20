import { useState } from 'react'
import { MessageSquare, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { useConversationStore } from '../../stores/conversationStore'
import { useConversationMenu } from './useConversationMenu'

export function ConversationList({ onSelect }: { onSelect?: () => void }) {
  const conversations = useConversationStore(s => s.conversations)
  const activeId = useConversationStore(s => s.activeConversationId)
  const loading = useConversationStore(s => s.loading)
  const error = useConversationStore(s => s.error)
  const select = useConversationStore(s => s.selectConversation)
  const { openId, setOpenId, rename } = useConversationMenu()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const beginRename = (id: string, title: string) => { setEditingId(id); setDraft(title); setOpenId(null) }
  const saveRename = async (id: string) => { if (draft.trim()) await rename(id, draft); setEditingId(null) }
  return <div className="conversation-list">
    {loading && conversations.length === 0 && <div className="history-state"><span className="mini-spinner" /> Loading history</div>}
    {error && conversations.length === 0 && <div className="history-state history-error">History unavailable</div>}
    {!loading && !error && conversations.length === 0 && <div className="history-state">Your conversations will appear here.</div>}
    {conversations.map(c => <div className={`conversation-row ${activeId === c.id ? 'conversation-active' : ''}`} key={c.id}>
      {editingId === c.id ? <form className="rename-form" onSubmit={e => { e.preventDefault(); void saveRename(c.id) }}><input autoFocus value={draft} onChange={e => setDraft(e.target.value)} onBlur={() => void saveRename(c.id)} onKeyDown={e => { if (e.key === 'Escape') setEditingId(null) }} maxLength={100} /><button type="submit" aria-label="Save title">↵</button></form> : <><button className="conversation-select" onClick={() => { void select(c.id); onSelect?.() }} title={c.title}><MessageSquare size={15} /><span>{c.title}</span></button><button className="conversation-more" aria-label={`Options for ${c.title}`} onClick={() => setOpenId(openId === c.id ? null : c.id)}><MoreHorizontal size={16} /></button>{openId === c.id && <div className="conversation-menu"><button onClick={() => beginRename(c.id, c.title)}><Pencil size={14} /> Rename</button><button className="danger-menu" onClick={() => { setOpenId(null); if (window.confirm(`Delete “${c.title}”? This cannot be undone.`)) void useConversationStore.getState().remove(c.id) }}><Trash2 size={14} /> Delete</button></div>}</>}
    </div>)}
  </div>
}
