"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/router"
import { 
  Menu, 
  X, 
  Home, 
  LogOut, 
  Receipt, 
  Activity, 
  Users, 
  FolderOpen, 
  Settings, 
  Ambulance,
  ChevronRight,
  Bell,
  Search,
  User
} from "lucide-react"

type LayoutProps = {
  children: React.ReactNode
}

const navItems = [
  { path: "/dashboard", name: "Dashboard", icon: Home, roles: ["SuperAdmin", "Admin"] },
  { path: "/ambulancia", name: "Ambulancias", icon: Ambulance, roles: ["SuperAdmin", "Admin"] },
  { path: "/aph-digital", name: "APH Digital", icon: Activity, roles: ["SuperAdmin", "Admin", "Usuario"] },
  { path: "/aph-digital/create", name: "APH Digital", icon: Activity, roles: ["SuperAdmin", "Admin", "Usuario"], hidden: true },
  { path: "/aph-digital/edit/[id]", name: "APH Digital", icon: Activity, roles: ["SuperAdmin", "Admin"], hidden: true },
  { path: "/aph-digital/print/[id]", name: "APH Digital", icon: Activity, roles: ["SuperAdmin", "Admin", "Usuario"], hidden: true },
  { path: "/aph-digital/view/[id]", name: "APH Digital", icon: Activity, roles: ["SuperAdmin", "Admin", "Usuario"], hidden: true },
  { path: "/facturacion", name: "Facturación", icon: Receipt, roles: ["SuperAdmin", "Admin"] },
  { path: "/users", name: "Usuarios", icon: Users, roles: ["SuperAdmin", "Admin"] },
  { path: "/bitacoras", name: "Bitácoras", icon: FolderOpen, roles: ["SuperAdmin", "Admin"] },
  { path: "/configuracion", name: "Configuración", icon: Settings, roles: ["SuperAdmin", "Admin", "Usuario"] },
  { path: "/users/create", name: "Crear Usuario", icon: Users, roles: ["SuperAdmin", "Admin"], hidden: true },
  { path: "/users/edit/[id]", name: "Editar Usuario", icon: Users, roles: ["SuperAdmin", "Admin"], hidden: true },
]

export default function GeneralLayout({ children }: LayoutProps) {
  const router = useRouter()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [userRole, setUserRole] = useState<string | null>(null)
  const [userName, setUserName] = useState<string>("")

  useEffect(() => {
    const storedRole = localStorage.getItem("role")
    const storedUser = localStorage.getItem("user")
    setUserRole(storedRole)
    setUserName(storedUser || "Usuario")
  }, [])

  useEffect(() => {
    if (!router.isReady || userRole === null) {
      return
    }

    if (!userRole) {
      router.replace("/")
      return
    }

    const allowedPathsForRole = navItems.filter((item) => item.roles.includes(userRole)).map((item) => item.path)

    if (router.pathname === "/") {
      return
    }

    const isPathAllowed = allowedPathsForRole.some((path) => {
      if (path.includes("[id]")) {
        const staticPath = path.split("/[id]")[0]
        return router.pathname.startsWith(staticPath)
      }
      return router.pathname === path
    })

    if (!isPathAllowed) {
      if (userRole === "SuperAdmin" || userRole === "Admin") {
        router.replace("/dashboard")
      } else if (userRole === "Usuario") {
        router.replace("/aph-digital")
      } else {
        router.replace("/")
      }
    }
  }, [router.isReady, router.pathname, userRole, router])

  const handleLogout = () => {
    localStorage.removeItem("authToken")
    localStorage.removeItem("token")
    localStorage.removeItem("role")
    localStorage.removeItem("user")
    router.push("/")
  }

  const filteredNavItems = navItems.filter((item) => userRole && item.roles.includes(userRole) && !item.hidden)

  const isActivePath = (path: string) => {
    if (path.includes("[id]")) {
      const staticPath = path.split("/[id]")[0]
      return router.pathname.startsWith(staticPath)
    }
    return router.pathname === path
  }

  // Loading state
  if (userRole === null) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 via-gray-50 to-slate-100">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-full border-4 border-teal-100 border-t-teal-500 animate-spin" />
          </div>
          <p className="text-sm text-gray-500 font-medium">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar - Desktop */}
      <aside 
        className={`
          hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:z-50
          ${isSidebarCollapsed ? 'lg:w-20' : 'lg:w-64'}
          transition-all duration-300 ease-out
        `}
      >
        <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border">
          {/* Logo */}
          <div className={`
            flex items-center h-16 px-4 border-b border-sidebar-border
            ${isSidebarCollapsed ? 'justify-center' : 'gap-3'}
          `}>
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
              <Ambulance className="w-5 h-5" />
            </div>
            {!isSidebarCollapsed && (
              <div className="flex flex-col">
                <span className="text-lg font-semibold text-sidebar-foreground">SIGTA</span>
                <span className="text-xs text-sidebar-foreground/60">Sistema de Gestión</span>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4 px-2">
            <div className="space-y-1">
              {filteredNavItems.map((item) => {
                const Icon = item.icon
                const isActive = isActivePath(item.path)
                
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`
                      group flex items-center gap-3 px-3 py-2.5 rounded-lg
                      text-sm font-medium transition-all duration-200
                      ${isActive 
                        ? 'bg-sidebar-primary/15 text-sidebar-primary' 
                        : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
                      }
                      ${isSidebarCollapsed ? 'justify-center' : ''}
                    `}
                    title={isSidebarCollapsed ? item.name : undefined}
                  >
                    <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-sidebar-primary' : ''}`} />
                    {!isSidebarCollapsed && (
                      <>
                        <span className="flex-1">{item.name}</span>
                        {isActive && (
                          <ChevronRight className="w-4 h-4 opacity-60" />
                        )}
                      </>
                    )}
                  </Link>
                )
              })}
            </div>
          </nav>

          {/* User section */}
          <div className="p-4 border-t border-sidebar-border">
            {!isSidebarCollapsed ? (
              <div className="flex items-center gap-3 mb-3 px-2">
                <div className="w-9 h-9 rounded-full bg-sidebar-accent flex items-center justify-center">
                  <User className="w-4 h-4 text-sidebar-foreground/80" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-sidebar-foreground truncate">{userName}</p>
                  <p className="text-xs text-sidebar-foreground/60 truncate">{userRole}</p>
                </div>
              </div>
            ) : null}
            <button
              onClick={handleLogout}
              className={`
                flex items-center gap-3 w-full px-3 py-2.5 rounded-lg
                text-sm font-medium transition-all duration-200
                text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground
                ${isSidebarCollapsed ? 'justify-center' : ''}
              `}
              title={isSidebarCollapsed ? "Cerrar Sesión" : undefined}
            >
              <LogOut className="w-5 h-5" />
              {!isSidebarCollapsed && <span>Cerrar Sesión</span>}
            </button>
          </div>

          {/* Collapse toggle */}
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="hidden lg:flex items-center justify-center h-10 border-t border-sidebar-border text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
          >
            <ChevronRight className={`w-4 h-4 transition-transform ${isSidebarCollapsed ? '' : 'rotate-180'}`} />
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-50 w-72 lg:hidden
          transform transition-transform duration-300 ease-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full bg-sidebar">
          {/* Mobile header */}
          <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
                <Ambulance className="w-5 h-5" />
              </div>
              <span className="text-lg font-semibold text-sidebar-foreground">SIGTA</span>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-2 rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Mobile navigation */}
          <nav className="flex-1 overflow-y-auto py-4 px-3">
            <div className="space-y-1">
              {filteredNavItems.map((item) => {
                const Icon = item.icon
                const isActive = isActivePath(item.path)
                
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-lg
                      text-sm font-medium transition-all duration-200
                      ${isActive 
                        ? 'bg-sidebar-primary/15 text-sidebar-primary' 
                        : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
                      }
                    `}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-sidebar-primary' : ''}`} />
                    <span>{item.name}</span>
                    {isActive && <ChevronRight className="w-4 h-4 ml-auto opacity-60" />}
                  </Link>
                )
              })}
            </div>
          </nav>

          {/* Mobile user section */}
          <div className="p-4 border-t border-sidebar-border">
            <div className="flex items-center gap-3 mb-3 px-2">
              <div className="w-10 h-10 rounded-full bg-sidebar-accent flex items-center justify-center">
                <User className="w-5 h-5 text-sidebar-foreground/80" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-sidebar-foreground">{userName}</p>
                <p className="text-xs text-sidebar-foreground/60">{userRole}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <div className={`
        flex-1 flex flex-col min-h-screen
        ${isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'}
        transition-all duration-300 ease-out
      `}>
        {/* Top navbar */}
        <header className="sticky top-0 z-40 h-16 px-4 lg:px-6 flex items-center justify-between bg-white/80 backdrop-blur-xl border-b border-gray-200/60 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {/* Mobile menu button */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden p-2 -ml-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Search bar - Desktop only */}
          <div className="hidden md:flex flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar..."
                className="w-full h-10 pl-10 pr-4 rounded-xl bg-gray-50 border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all"
              />
            </div>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-3">
            {/* Notifications */}
            <button className="relative p-2.5 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
            </button>

            {/* User dropdown - Desktop */}
            <div className="hidden sm:flex items-center gap-3 pl-4 border-l border-gray-200">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">{userName}</p>
                <p className="text-xs text-gray-500">{userRole}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-sm">
                <User className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto bg-gradient-to-br from-gray-50 via-gray-50 to-slate-100">
          <div className="p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
