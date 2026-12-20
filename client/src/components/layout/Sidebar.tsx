import { useState } from 'react'
import { Bot, ChevronDown, Command, MessageSquarePlus, MoreHorizontal, Search, Settings2, Sparkles, X } from 'lucide-react'
import { useConversationStore } from '../../stores/conversationStore'
import { useUIStore } from '../../stores/uiStore'
import { ConversationSearch } from '../conversations/ConversationSearch'
import { ConversationList } from '../conversations/ConversationList'

export function Sidebar() {
  const collapsed = useUIStore(s => s.sidebarCollapsed)
  const mobile = useUIStore(s => s.mobileSidebarOpen)
  const setMobile = useUIStore(s => s.setMobileOpen)
  const searchOpen = useUIStore(s => s.searchOpen)
  const setSearchOpen = useUIStore(s => s.setSearchOpen)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const newChat = useConversationStore(s => s.newChat)
  const startNew = () => { newChat(); setSearchOpen(false); setMobile(false) }
  return <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobile ? 'sidebar-mobile-open' : ''}`}>
    <div className="brand-row"><div className="brand-mark"><Sparkles size={18} strokeWidth={1.8} /></div>{!collapsed && <div className="brand-copy"><span className="brand-name">omni<span>ai</span></span><span className="brand-version">ARQYON · V1.0</span></div>}<button className="icon-button sidebar-close" aria-label="Close sidebar" onClick={() => setMobile(false)}><X size={18} /></button></div>
    <div className="sidebar-actions"><button className="new-chat-button" onClick={startNew} title="New chat"><MessageSquarePlus size={17} />{!collapsed && <><span>New chat</span><kbd>⌘ K</kbd></>}</button><button className="search-button" onClick={() => setSearchOpen(!searchOpen)} title="Search conversations"><Search size={17} />{!collapsed && <><span>Search</span><kbd><Command size={11} /> K</kbd></>}</button></div>
    {!collapsed && <>{searchOpen ? <ConversationSearch onSelect={() => setMobile(false)} /> : <><div className="history-label"><span>Recent conversations</span><ChevronDown size={13} /></div><ConversationList onSelect={() => setMobile(false)} /></>}</>}
    <div className="sidebar-bottom"><button className="settings-row" onClick={() => setSettingsOpen(v => !v)}><Settings2 size={16} />{!collapsed && <><span>Settings</span><MoreHorizontal size={16} className="settings-more" /></>}</button>{settingsOpen && !collapsed && <div className="settings-popover"><div className="settings-title"><Bot size={15} /> Omni AI</div><div>Version 1.0.0</div><div className="settings-caption">A workspace by ARQYON</div></div>}<div className="sidebar-foot"><div className="profile-avatar">A</div>{!collapsed && <div className="profile-info"><strong>Omni AI</strong><span>Personal workspace</span></div>}{!collapsed && <span className="version-pill">V1</span>}</div></div>
  </aside>
}
