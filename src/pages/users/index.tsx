"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/router"
import { PlusCircle, Edit, Trash2, Loader2, Users, Search, User, Phone, Shield, AlertCircle } from "lucide-react"
import GeneralLayout from "@/components/GeneralLayout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { userService } from "@/services/users.service"

interface Rol {
    id: number
    nombre: string
    descripcion: string
}

interface User {
    id: string
    nombre: string
    apellido: string
    username: string
    telefono?: string
    rol: Rol
}

function UsersPage() {
    const [users, setUsers] = useState<User[]>([])
    const [filteredUsers, setFilteredUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [searchTerm, setSearchTerm] = useState("")
    const router = useRouter()

    const fetchUsers = async () => {
        setLoading(true)
        setError(null)
        try {
            const data = await userService.getUsers()
            setUsers(data)
            setFilteredUsers(data)
        } catch (err: any) {
            console.error("Error fetching users:", err)
            setError(err.message || "No se pudieron cargar los usuarios.")
            if (err.message.includes("token")) {
                router.push("/")
            }
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchUsers()
    }, [])

    useEffect(() => {
        const filtered = users.filter((user) =>
            user.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.rol?.nombre.toLowerCase().includes(searchTerm.toLowerCase())
        )
        setFilteredUsers(filtered)
    }, [searchTerm, users])

    const handleDelete = async (userId: string) => {
        if (!confirm("¿Estás seguro de que quieres eliminar este usuario?")) {
            return
        }

        try {
            await userService.deleteUser(userId)
            setUsers(users.filter((user) => user.id !== userId))
            alert("Usuario eliminado exitosamente.")
        } catch (err: any) {
            console.error("Error deleting user:", err)
            alert(`Error al eliminar usuario: ${err.message}`)
            if (err.message.includes("token")) {
                router.push("/")
            }
        }
    }

    const getRoleBadgeVariant = (rolName: string) => {
        switch (rolName.toLowerCase()) {
            case 'superadmin':
                return 'default'
            case 'admin':
                return 'info'
            case 'usuario':
                return 'success'
            default:
                return 'neutral'
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] gap-4">
                <div className="relative">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/20 animate-pulse">
                        <Users className="w-8 h-8 text-white" />
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <p className="text-slate-500 font-medium">Cargando usuarios...</p>
            </div>
        )
    }

    if (!Array.isArray(users)) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <Card className="max-w-md w-full">
                    <CardContent className="pt-6 text-center">
                        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                            <AlertCircle className="h-8 w-8 text-destructive" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">Error de Datos</h3>
                        <p className="text-muted-foreground mb-6">Los datos de usuarios no son válidos.</p>
                        <Button onClick={fetchUsers}>Reintentar</Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <Card className="max-w-md w-full">
                    <CardContent className="pt-6 text-center">
                        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                            <AlertCircle className="h-8 w-8 text-destructive" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">Error</h3>
                        <p className="text-muted-foreground mb-6">{error}</p>
                        <Button onClick={fetchUsers}>Reintentar</Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
                        <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Gestión de Usuarios</h1>
                        <p className="text-slate-500 text-sm mt-0.5">
                            <span className="font-semibold text-teal-600">{filteredUsers.length}</span> {filteredUsers.length === 1 ? 'usuario' : 'usuarios'} {searchTerm && 'encontrados'}
                        </p>
                    </div>
                </div>
                <Link href="/users/create">
                    <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold text-sm shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                        <PlusCircle className="h-4 w-4" />
                        Crear Usuario
                    </button>
                </Link>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-4">
                <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar por nombre, apellido, username o rol..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 focus:bg-white transition-all"
                    />
                </div>
            </div>

            {/* Users Grid */}
            {filteredUsers.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200/60 shadow-[0_4px_12px_rgba(0,0,0,0.04)] py-16 text-center">
                    <div className="w-20 h-20 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-5">
                        <User className="h-10 w-10 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                        {searchTerm ? 'No se encontraron usuarios' : 'No hay usuarios registrados'}
                    </h3>
                    <p className="text-gray-500 mb-6">
                        {searchTerm ? 'Intenta con otros términos de búsqueda' : 'Comienza creando tu primer usuario'}
                    </p>
                    {!searchTerm && (
                        <Link href="/users/create">
                            <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-500 text-white font-medium text-sm shadow-sm hover:bg-teal-600 transition-colors">
                                <PlusCircle className="h-4 w-4" />
                                Crear Usuario
                            </button>
                        </Link>
                    )}
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredUsers.map((user) => (
                        <div key={user.id} className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:border-teal-200 transition-all duration-200 overflow-hidden">
                            <div className="p-5">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center flex-shrink-0 shadow-sm">
                                        <User className="h-6 w-6 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <h3 className="font-semibold text-gray-900 truncate">
                                                    {user.nombre} {user.apellido}
                                                </h3>
                                                <p className="text-sm text-gray-500">@{user.username}</p>
                                            </div>
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                                                user.rol?.nombre?.toLowerCase() === 'superadmin' 
                                                    ? 'bg-teal-50 text-teal-700 border-teal-200' 
                                                    : user.rol?.nombre?.toLowerCase() === 'admin'
                                                    ? 'bg-sky-50 text-sky-700 border-sky-200'
                                                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            }`}>
                                                {user.rol?.nombre || "N/A"}
                                            </span>
                                        </div>
                                        
                                        <div className="flex items-center gap-2 mt-3 text-sm text-gray-500">
                                            <Phone className="h-4 w-4" />
                                            <span>{user.telefono || "No registrado"}</span>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-100">
                                    <Link href={`/users/edit/${user.id}`}>
                                        <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors">
                                            <Edit className="h-4 w-4" />
                                            Editar
                                        </button>
                                    </Link>
                                    <button 
                                        onClick={() => handleDelete(user.id)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

UsersPage.getLayout = (page: React.ReactElement) => {
    return <GeneralLayout>{page}</GeneralLayout>
}

export default UsersPage
