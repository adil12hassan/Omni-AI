import { ArrowUpRight, Braces, Lightbulb, Search, Sparkles } from 'lucide-react'
import { useRef } from 'react'
import { useChatStore } from '../../stores/chatStore'

const suggestions = [
  { icon: Lightbulb, title: 'Explain a complex concept', prompt: 'Explain a complex concept in a clear, intuitive way.' },
  { icon: Braces, title: 'Help me write code', prompt: 'Help me write code. I’ll share what I’m building.' },
  { icon: Search, title: 'Analyze a problem', prompt: 'Help me analyze a problem and find a practical solution.' },
  { icon: Sparkles, title: 'Research an idea', prompt: 'Help me research an idea and explore its possibilities.' },
]
export function EmptyState() {
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  // The composer listens for this lightweight event so suggestions populate without sending.
  const populate = (text: string) => { window.dispatchEvent(new CustomEvent('omni:populate-composer', { detail: text })) }
  const streaming = useChatStore(s => s.isStreaming)
  return <div className="empty-state"><div className="welcome-kicker"><span className="welcome-icon"><Sparkles size={14} /></span><span>YOUR INTELLIGENT WORKSPACE</span></div><h1>How can I help<br /><em>you today?</em></h1><p className="welcome-description">Your intelligent workspace for ideas, research,<br className="desktop-break" /> development, and problem-solving.</p><div className="suggestion-grid">{suggestions.map(({ icon: Icon, title, prompt }, i) => <button key={title} className="suggestion-card" disabled={streaming} onClick={() => { populate(prompt); inputRef.current?.focus() }}><span className={`suggestion-icon suggestion-${i}`}><Icon size={17} /></span><span className="suggestion-title">{title}</span><ArrowUpRight size={15} className="suggestion-arrow" /></button>)}</div><div className="empty-footnote"><span className="footnote-line" />Built for the way you think<span className="footnote-line" /></div></div>
}
