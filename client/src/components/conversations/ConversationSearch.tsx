import { useEffect, useState } from 'react'
import { ArrowUpRight, Search, X } from 'lucide-react'
import { conversationService } from '../../services/conversationService'
import { useConversationStore } from '../../stores/conversationStore'
import { useUIStore } from '../../stores/uiStore'
import type { Conversation } from '../../types'
import { toast } from 'sonner'

export function ConversationSearch({ onSelect }: { onSelect?: () => void }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const select = useConversationStore(s => s.selectConversation)
  const setSearchOpen = useUIStore(s => s.setSearchOpen)
  useEffect(() => {
    if (!query.trim()) { setResults([]); setSearched(false); setLoading(false); return }
    let live = true
    setLoading(true)
    const timer = window.setTimeout(async () => {
      try { const data = await conversationService.search(query.trim()); if (live) { setResults(data); setSearched(true) } }
      catch (error) { if (live) { setResults([]); setSearched(true); toast.error(error instanceof Error ? error.message : 'Search is unavailable.') } }
      finally { if (live) setLoading(false) }
    }, 300)
    return () => { live = false; window.clearTimeout(timer) }
  }, [query])
  return <div className="search-panel"><div className="search-input-wrap"><Search size={15} /><input autoFocus placeholder="Search conversations" value={query} onChange={e => setQuery(e.target.value)} /><button aria-label="Clear search" onClick={() => setQuery('')}><X size={14} /></button></div>
    {!query.trim() && <p className="search-hint">Search titles and message content</p>}
    {loading && <div className="history-state"><span className="mini-spinner" /> Searching</div>}
    {!loading && searched && results.length === 0 && <div className="history-state">No conversations found.</div>}
    {!loading && results.map(c => <button className="search-result" key={c.id} onClick={() => { void select(c.id); setSearchOpen(false); onSelect?.() }}><span className="result-icon"><Search size={13} /></span><span>{c.title}</span><ArrowUpRight size={14} /></button>)}
  </div>
}
