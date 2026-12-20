import { useState } from 'react'
import { Check, Copy, Sparkles, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import type { Message } from '../../types'
import { MessageContent } from './MessageContent'

export function MessageItem({ message }: { message: Message }) {
  const [copied, setCopied] = useState(false)
  const assistant = message.role === 'assistant'
  const copy = async () => { try { await navigator.clipboard.writeText(message.content); setCopied(true); window.setTimeout(() => setCopied(false), 1600) } catch { toast.error('Could not copy to clipboard.') } }
  return <article className={`message-row ${assistant ? 'assistant-message' : 'user-message'}`}><div className={`message-avatar ${assistant ? 'assistant-avatar' : 'user-avatar'}`}>{assistant ? <Sparkles size={15} /> : <UserRound size={15} />}</div><div className="message-main"><div className="message-meta"><span>{assistant ? 'Omni AI' : 'You'}</span>{assistant && <span className="message-model">ASSISTANT</span>}</div><div className="message-body">{assistant ? <MessageContent content={message.content} /> : <p>{message.content}</p>}</div><div className="message-actions"><button onClick={() => void copy()} aria-label="Copy message">{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? 'Copied' : 'Copy'}</button></div></div></article>
}
