import { Menu, PanelLeftClose } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { ChatWorkspace } from '../chat/ChatWorkspace'
import { useUIStore } from '../../stores/uiStore'

export function AppLayout() {
  const collapsed = useUIStore(s => s.sidebarCollapsed)
  const mobile = useUIStore(s => s.mobileSidebarOpen)
  const setMobile = useUIStore(s => s.setMobileOpen)
  const toggle = useUIStore(s => s.toggleSidebar)
  return <div className="app-shell">
    <Sidebar />
    {mobile && <button className="mobile-scrim" aria-label="Close sidebar" onClick={() => setMobile(false)} />}
    <main className={`workspace ${collapsed ? 'workspace-wide' : ''}`}>
      <header className="topbar"><button className="icon-button mobile-menu" aria-label="Open sidebar" onClick={() => setMobile(true)}><Menu size={19} /></button><button className="icon-button desktop-collapse" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={toggle}><PanelLeftClose size={18} /></button><div className="topbar-label">Workspace <span>/</span> <strong>Chat</strong></div><div className="topbar-right"><div className="status-dot" /> <span>Omni AI</span></div></header>
      <ChatWorkspace />
    </main>
  </div>
}
