import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { CodeBlock } from './CodeBlock'
export function MessageContent({ content }: { content: string }) {
  return <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ code({ className, children, ...props }) { const match = /language-(\w+)/.exec(className || ''); const code = String(children).replace(/\n$/, ''); if (match || code.includes('\n')) return <CodeBlock language={match?.[1] || 'text'} value={code} />; return <code className="inline-code" {...props}>{children}</code> } }}>{content}</ReactMarkdown>
}
