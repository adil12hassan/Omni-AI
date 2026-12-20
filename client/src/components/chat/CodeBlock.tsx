import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { toast } from 'sonner'
export function CodeBlock({ language, value }: { language: string; value: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => { try { await navigator.clipboard.writeText(value); setCopied(true); window.setTimeout(() => setCopied(false), 1500) } catch { toast.error('Could not copy code.') } }
  return <div className="code-block"><div className="code-head"><span>{language}</span><button onClick={() => void copy()}>{copied ? <Check size={13} /> : <Copy size={13} />}{copied ? 'Copied' : 'Copy code'}</button></div><SyntaxHighlighter language={language} style={oneDark} PreTag="div" customStyle={{ margin: 0, padding: '16px 18px', background: 'transparent', fontSize: '13px', lineHeight: 1.7, overflowX: 'auto' }} codeTagProps={{ style: { fontFamily: 'var(--font-mono)' } }}>{value}</SyntaxHighlighter></div>
}
