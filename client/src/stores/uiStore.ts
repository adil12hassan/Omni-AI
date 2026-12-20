import { create } from 'zustand'
interface UIState { sidebarCollapsed: boolean; mobileSidebarOpen: boolean; searchOpen: boolean; toggleSidebar: () => void; setMobileOpen: (open: boolean) => void; setSearchOpen: (open: boolean) => void }
export const useUIStore = create<UIState>(set => ({ sidebarCollapsed: false, mobileSidebarOpen: false, searchOpen: false, toggleSidebar: () => set(s => ({ sidebarCollapsed: !s.sidebarCollapsed })), setMobileOpen: mobileSidebarOpen => set({ mobileSidebarOpen }), setSearchOpen: searchOpen => set({ searchOpen }) }))
