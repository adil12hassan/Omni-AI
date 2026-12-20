import { baseUrl, ApiError } from './api'
import type { StreamEvent } from '../types'

function dispatchRecord(record: string, onEvent: (event: StreamEvent) => void): boolean {
  const data = record.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n')
  if (!data) return false
  if (data === '[DONE]') return true
  let event: StreamEvent
  try { event = JSON.parse(data) as StreamEvent } catch { return false /* ignore malformed records and keep the stream alive */ }
  onEvent(event)
  return false
}

export async function streamChat(conversationId: string | null, content: string, signal: AbortSignal, onEvent: (event: StreamEvent) => void) {
  let response: Response
  try {
    response = await fetch(`${baseUrl}/api/chat/stream`, {
      method: 'POST', signal, headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify({ conversation_id: conversationId, messages: [{ role: 'user', content }] }),
    })
  } catch (error) {
    if (signal.aborted) throw error
    throw new ApiError('The chat request could not reach the backend.')
  }
  if (!response.ok) {
    let detail = `Chat request failed (${response.status}).`
    try { const body = await response.json() as { detail?: string }; if (body.detail) detail = body.detail } catch { /* status is enough */ }
    throw new ApiError(detail, response.status)
  }
  if (!response.body) throw new ApiError('The backend did not provide a response stream.')
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    while (true) {
      const { value, done } = await reader.read()
      buffer += decoder.decode(value, { stream: !done })
      const records = buffer.split(/\r?\n\r?\n/)
      buffer = records.pop() ?? ''
      for (const record of records) if (dispatchRecord(record, onEvent)) return
      if (done) break
    }
    if (buffer.trim()) dispatchRecord(buffer, onEvent)
  } finally { if (signal.aborted) await reader.cancel().catch(() => undefined); reader.releaseLock() }
}
