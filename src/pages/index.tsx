"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/router"
import { Ambulance, Lock, User, Activity, Shield, Clock, Loader2 } from "lucide-react"

export default function Home() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const getApiBaseUrl = () => {
    if (typeof window !== 'undefined') {
      return 'https://amed.hypercode.com.co/api';
    }
    return 'https://amed.hypercode.com.co/api';
  };

  const API_BASE_URL = getApiBaseUrl();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Error al iniciar sesión")
      }

      localStorage.setItem("token", data.access_token)
      localStorage.setItem("user", username)
      const userRole = data.role
      localStorage.setItem("role", userRole)

      if (userRole === "SuperAdmin" || userRole === "Admin") {
        router.push("/dashboard")
      } else if (userRole === "Usuario") {
        router.push("/aph-digital")
      } else {
        setError("Rol de usuario desconocido. Contacte al administrador.")
      }
    } catch (error) {
      console.error("Login error:", error)
      setError("Credenciales inválidas. Por favor, intente nuevamente.")
    } finally {
      setLoading(false)
    }
  }

  const features = [
    {
      icon: Ambulance,
      title: "Gestión de Ambulancias",
      description: "Monitoreo en tiempo real de la flota"
    },
    {
      icon: Activity,
      title: "APH Digital",
      description: "Formularios pre-hospitalarios digitales"
    },
    {
      icon: Shield,
      title: "Seguridad",
      description: "Datos protegidos y encriptados"
    },
    {
      icon: Clock,
      title: "Disponibilidad 24/7",
      description: "Sistema siempre disponible"
    }
  ]

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding & Features */}
      <div className="hidden lg:flex lg:w-1/2 bg-sidebar relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        </div>
        
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo & Title */}
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-sidebar-primary flex items-center justify-center">
                <Ambulance className="w-7 h-7 text-sidebar-primary-foreground" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-sidebar-foreground">SIGTA</h1>
                <p className="text-sidebar-foreground/60 text-sm">Sistema de Gestión</p>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-sidebar-foreground mb-2">
                Sistema Integral de Gestión de Traslados y Ambulancias
              </h2>
              <p className="text-sidebar-foreground/70 text-lg">
                Plataforma moderna para la gestión eficiente de servicios de salud pre-hospitalaria.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-8">
              {features.map((feature, index) => (
                <div 
                  key={index}
                  className="flex items-start gap-3 p-4 rounded-xl bg-sidebar-accent/50 backdrop-blur-sm"
                >
                  <div className="w-10 h-10 rounded-lg bg-sidebar-primary/20 flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-5 h-5 text-sidebar-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-sidebar-foreground text-sm">{feature.title}</h3>
                    <p className="text-sidebar-foreground/60 text-xs mt-0.5">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="text-sidebar-foreground/40 text-sm">
            <p>Desarrollado con tecnología de vanguardia para el sector salud</p>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-background">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Ambulance className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">SIGTA</h1>
              <p className="text-muted-foreground text-xs">Sistema de Gestión</p>
            </div>
          </div>

          {/* Form Header */}
          <div className="text-center lg:text-left mb-8">
            <h2 className="text-2xl font-semibold text-foreground">Bienvenido de vuelta</h2>
            <p className="text-muted-foreground mt-1">Ingresa tus credenciales para acceder</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-destructive/20 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold">!</span>
              </div>
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="username" className="text-sm font-medium text-foreground">
                Usuario
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <User className="w-5 h-5" />
                </div>
                <input
                  id="username"
                  type="text"
                  placeholder="Ingrese su usuario"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full h-12 pl-11 pr-4 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-foreground">
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  id="password"
                  type="password"
                  placeholder="Ingrese su contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 pl-11 pr-4 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-primary text-primary-foreground font-medium rounded-lg shadow-sm transition-all duration-200 hover:bg-primary/90 hover:shadow-md active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Iniciando sesión...
                </>
              ) : (
                "Iniciar sesión"
              )}
            </button>
          </form>

          {/* Heartbeat Animation */}
          <div className="mt-8 flex justify-center">
            <div className="loading">
              <svg width="64px" height="48px">
                <polyline points="0.157 23.954, 14 23.954, 21.843 48, 43 0, 50 24, 64 24" id="back"></polyline>
                <polyline points="0.157 23.954, 14 23.954, 21.843 48, 43 0, 50 24, 64 24" id="front"></polyline>
              </svg>
            </div>
          </div>

          {/* Footer */}
          <p className="mt-8 text-center text-xs text-muted-foreground">
            Sistema protegido. Acceso solo para personal autorizado.
          </p>
        </div>
      </div>
    </div>
  )
}
