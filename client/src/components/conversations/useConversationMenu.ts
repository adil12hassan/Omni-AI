import { useState } from 'react'
import { useConversationStore } from '../../stores/conversationStore'
export function useConversationMenu() {
  const [openId, setOpenId] = useState<string | null>(null)
  const renameConversation = useConversationStore(s => s.rename)
  const rename = async (id: string, title: string) => { try { await renameConversation(id, title) } catch { /* store reports the error */ } }
  return { openId, setOpenId, rename }
}
