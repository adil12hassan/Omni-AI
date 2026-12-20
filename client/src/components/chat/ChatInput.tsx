import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowUp, Square } from 'lucide-react'
import { useChatStore } from '../../stores/chatStore'

export function ChatInput() {
  const [value, setValue] = useState('')
  const textarea = useRef<HTMLTextAreaElement>(null)
  const isStreaming = useChatStore(s => s.isStreaming)
  const send = useChatStore(s => s.sendMessage)
  const stop = useChatStore(s => s.stop)
  const submit = () => { if (!value.trim() || isStreaming) return; const content = value; setValue(''); if (textarea.current) textarea.current.style.height = 'auto'; void send(content) }
  useEffect(() => {
    const handler = (event: Event) => { const prompt = (event as CustomEvent<string>).detail; setValue(prompt); requestAnimationFrame(() => { if (textarea.current) { textarea.current.focus(); textarea.current.style.height = 'auto'; textarea.current.style.height = `${Math.min(textarea.current.scrollHeight, 180)}px` } }) }
    window.addEventListener('omni:populate-composer', handler)
    return () => window.removeEventListener('omni:populate-composer', handler)
  }, [])
  const keyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); submit() } }
  const change = (text: string) => { setValue(text); if (textarea.current) { textarea.current.style.height = 'auto'; textarea.current.style.height = `${Math.min(textarea.current.scrollHeight, 180)}px` } }
  return <div className="composer"><textarea ref={textarea} rows={1} value={value} onChange={e => change(e.target.value)} onKeyDown={keyDown} disabled={false} placeholder="Message Omni AI…" aria-label="Message Omni AI" />{isStreaming ? <button className="send-button stop-button" onClick={stop} aria-label="Stop generating"><Square size={14} fill="currentColor" /></button> : <button className="send-button" onClick={submit} disabled={!value.trim()} aria-label="Send message"><ArrowUp size={18} /></button>}<div className="composer-shortcut">Press <kbd>Enter</kbd> to send <span>·</span> <kbd>Shift + Enter</kbd> for a new line</div></div>
}
