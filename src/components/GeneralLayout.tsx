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
  User,
  Heart,
  ChevronLeft
} from "lucide-react"

type LayoutProps = {
  children: React.ReactNode
}

const navItems = [
  { path: "/dashboard", name: "Dashboard", icon: Home, roles: ["SuperAdmin", "Admin"], description: "Vista general" },
  { path: "/ambulancia", name: "Ambulancias", icon: Ambulance, roles: ["SuperAdmin", "Admin"], description: "Gestión de flota" },
  { path: "/aph-digital", name: "APH Digital", icon: Activity, roles: ["SuperAdmin", "Admin", "Usuario"], description: "Formularios" },
  { path: "/aph-digital/create", name: "APH Digital", icon: Activity, roles: ["SuperAdmin", "Admin", "Usuario"], hidden: true },
  { path: "/aph-digital/edit/[id]", name: "APH Digital", icon: Activity, roles: ["SuperAdmin", "Admin"], hidden: true },
  { path: "/aph-digital/print/[id]", name: "APH Digital", icon: Activity, roles: ["SuperAdmin", "Admin", "Usuario"], hidden: true },
  { path: "/aph-digital/view/[id]", name: "APH Digital", icon: Activity, roles: ["SuperAdmin", "Admin", "Usuario"], hidden: true },
  { path: "/facturacion", name: "Facturación", icon: Receipt, roles: ["SuperAdmin", "Admin"], description: "Reportes financieros" },
  { path: "/users", name: "Usuarios", icon: Users, roles: ["SuperAdmin", "Admin"], description: "Administración" },
  { path: "/bitacoras", name: "Bitácoras", icon: FolderOpen, roles: ["SuperAdmin", "Admin"], description: "Registro de traslados" },
  { path: "/configuracion", name: "Configuración", icon: Settings, roles: ["SuperAdmin", "Admin", "Usuario"], description: "Ajustes" },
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

  const getCurrentPageTitle = () => {
    const currentItem = navItems.find(item => isActivePath(item.path))
    return currentItem?.name || "Dashboard"
  }

  // Loading state
  if (userRole === null) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/20 animate-pulse">
              <Heart className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar - Desktop */}
      <aside 
        className={`
          hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:z-50
          ${isSidebarCollapsed ? 'lg:w-20' : 'lg:w-72'}
          transition-all duration-300 ease-out
        `}
      >
        <div className="flex flex-col h-full bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-teal-500/5 rounded-full blur-3xl" />
          </div>

          {/* Logo */}
          <div className={`
            relative flex items-center h-16 px-5 border-b border-white/5
            ${isSidebarCollapsed ? 'justify-center' : 'gap-3.5'}
          `}>
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 shadow-lg shadow-teal-500/20">
              <Heart className="w-5 h-5 text-white" />
            </div>
            {!isSidebarCollapsed && (
              <div className="flex flex-col">
                <span className="text-lg font-bold text-white tracking-tight">SIGTA</span>
                <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Healthcare System</span>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-6 px-3 relative">
            {!isSidebarCollapsed && (
              <div className="px-3 mb-4">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Menú Principal</p>
              </div>
            )}
            <div className="space-y-1.5">
              {filteredNavItems.map((item) => {
                const Icon = item.icon
                const isActive = isActivePath(item.path)
                
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`
                      group relative flex items-center gap-3 px-3 py-3 rounded-xl
                      text-sm font-medium transition-all duration-200
                      ${isActive 
                        ? 'bg-gradient-to-r from-teal-500/20 to-teal-500/5 text-white' 
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      }
                      ${isSidebarCollapsed ? 'justify-center' : ''}
                    `}
                    title={isSidebarCollapsed ? item.name : undefined}
                  >
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-teal-400 rounded-r-full" />
                    )}
                    <div className={`
                      flex items-center justify-center w-9 h-9 rounded-lg transition-all
                      ${isActive 
                        ? 'bg-teal-500/20 text-teal-400' 
                        : 'bg-white/5 text-slate-400 group-hover:bg-white/10 group-hover:text-white'
                      }
                    `}>
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                    {!isSidebarCollapsed && (
                      <div className="flex-1 min-w-0">
                        <span className="block truncate">{item.name}</span>
                        {item.description && (
                          <span className="block text-[10px] text-slate-500 truncate mt-0.5">{item.description}</span>
                        )}
                      </div>
                    )}
                    {!isSidebarCollapsed && isActive && (
                      <ChevronRight className="w-4 h-4 text-teal-400/60" />
                    )}
                  </Link>
                )
              })}
            </div>
          </nav>

          {/* User section */}
          <div className="relative p-4 border-t border-white/5">
            {!isSidebarCollapsed ? (
              <div className="flex items-center gap-3 p-3 mb-2 rounded-xl bg-white/5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white font-semibold text-sm shadow-lg">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{userName}</p>
                  <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">{userRole}</p>
                </div>
              </div>
            ) : null}
            <button
              onClick={handleLogout}
              className={`
                flex items-center gap-3 w-full px-3 py-2.5 rounded-xl
                text-sm font-medium transition-all duration-200
                text-slate-400 hover:bg-rose-500/10 hover:text-rose-400
                ${isSidebarCollapsed ? 'justify-center' : ''}
              `}
              title={isSidebarCollapsed ? "Cerrar Sesión" : undefined}
            >
              <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center">
                <LogOut className="w-[18px] h-[18px]" />
              </div>
              {!isSidebarCollapsed && <span>Cerrar Sesión</span>}
            </button>
          </div>

          {/* Collapse toggle */}
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="hidden lg:flex items-center justify-center h-12 border-t border-white/5 text-slate-500 hover:text-white hover:bg-white/5 transition-all"
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden animate-fade-in"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-50 w-80 lg:hidden
          transform transition-transform duration-300 ease-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950">
          {/* Mobile header */}
          <div className="flex items-center justify-between h-16 px-5 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 shadow-lg shadow-teal-500/20">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">SIGTA</span>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-2 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Mobile navigation */}
          <nav className="flex-1 overflow-y-auto py-6 px-4">
            <div className="px-2 mb-4">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Menú Principal</p>
            </div>
            <div className="space-y-1.5">
              {filteredNavItems.map((item) => {
                const Icon = item.icon
                const isActive = isActivePath(item.path)
                
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`
                      group relative flex items-center gap-3 px-3 py-3.5 rounded-xl
                      text-sm font-medium transition-all duration-200
                      ${isActive 
                        ? 'bg-gradient-to-r from-teal-500/20 to-teal-500/5 text-white' 
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      }
                    `}
                  >
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-teal-400 rounded-r-full" />
                    )}
                    <div className={`
                      flex items-center justify-center w-10 h-10 rounded-lg
                      ${isActive 
                        ? 'bg-teal-500/20 text-teal-400' 
                        : 'bg-white/5 text-slate-400'
                      }
                    `}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <span className="block">{item.name}</span>
                      {item.description && (
                        <span className="block text-xs text-slate-500 mt-0.5">{item.description}</span>
                      )}
                    </div>
                    {isActive && <ChevronRight className="w-4 h-4 text-teal-400/60" />}
                  </Link>
                )
              })}
            </div>
          </nav>

          {/* Mobile user section */}
          <div className="p-4 border-t border-white/5">
            <div className="flex items-center gap-3 p-3 mb-3 rounded-xl bg-white/5">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white font-semibold shadow-lg">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">{userName}</p>
                <p className="text-xs text-slate-500">{userRole}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-3 rounded-xl text-sm font-medium text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
                <LogOut className="w-5 h-5" />
              </div>
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <div className={`
        flex-1 flex flex-col min-h-screen
        ${isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-72'}
        transition-all duration-300 ease-out
      `}>
        {/* Top navbar */}
        <header className="sticky top-0 z-40 h-16 px-4 lg:px-8 flex items-center justify-between bg-white/80 backdrop-blur-xl border-b border-slate-200/60">
          {/* Left side */}
          <div className="flex items-center gap-4">
            {/* Mobile menu button */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2.5 -ml-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Page title - Desktop */}
            <div className="hidden md:block">
              <h1 className="text-lg font-bold text-slate-900">{getCurrentPageTitle()}</h1>
            </div>
          </div>

          {/* Search bar - Desktop */}
          <div className="hidden lg:flex flex-1 max-w-lg mx-8">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar pacientes, formularios, traslados..."
                className="w-full h-11 pl-11 pr-4 rounded-xl bg-slate-100/80 border-0 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:outline-none transition-all"
              />
            </div>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-2">
            {/* Mobile search */}
            <button className="lg:hidden p-2.5 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors">
              <Search className="w-5 h-5" />
            </button>

            {/* Notifications */}
            <button className="relative p-2.5 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white" />
            </button>

            {/* Divider */}
            <div className="hidden sm:block w-px h-8 bg-slate-200 mx-2" />

            {/* User dropdown - Desktop */}
            <div className="hidden sm:flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-900">{userName}</p>
                <p className="text-xs text-slate-500">{userRole}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-sm text-white font-semibold text-sm">
                {userName.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <div className="p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
