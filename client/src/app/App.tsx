import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AppLayout } from '../components/layout/AppLayout'
import { useConversationStore } from '../stores/conversationStore'

export function App() {
  const fetchConversations = useConversationStore(s => s.fetchConversations)
  useEffect(() => { void fetchConversations() }, [fetchConversations])
  return <><Routes><Route path="*" element={<AppLayout />} /></Routes><Toaster theme="dark" position="bottom-right" richColors closeButton /></>
}
