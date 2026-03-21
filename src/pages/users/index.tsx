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
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Cargando usuarios...</p>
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
                <div>
                    <h1 className="text-2xl font-semibold text-foreground">Gestión de Usuarios</h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        {filteredUsers.length} {filteredUsers.length === 1 ? 'usuario' : 'usuarios'} {searchTerm && 'encontrados'}
                    </p>
                </div>
                <Link href="/users/create">
                    <Button>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Crear Usuario
                    </Button>
                </Link>
            </div>

            {/* Search Bar */}
            <Card>
                <CardContent className="py-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Buscar por nombre, apellido, username o rol..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary transition-all"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Users Grid */}
            {filteredUsers.length === 0 ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                            <User className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-1">
                            {searchTerm ? 'No se encontraron usuarios' : 'No hay usuarios registrados'}
                        </h3>
                        <p className="text-muted-foreground mb-6">
                            {searchTerm ? 'Intenta con otros términos de búsqueda' : 'Comienza creando tu primer usuario'}
                        </p>
                        {!searchTerm && (
                            <Link href="/users/create">
                                <Button>
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Crear Usuario
                                </Button>
                            </Link>
                        )}
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredUsers.map((user) => (
                        <Card key={user.id} className="group hover:border-primary/20 transition-colors">
                            <CardContent className="p-5">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                                        <User className="h-6 w-6 text-primary" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <h3 className="font-semibold text-foreground truncate">
                                                    {user.nombre} {user.apellido}
                                                </h3>
                                                <p className="text-sm text-muted-foreground">@{user.username}</p>
                                            </div>
                                            <Badge variant={getRoleBadgeVariant(user.rol?.nombre || '')}>
                                                {user.rol?.nombre || "N/A"}
                                            </Badge>
                                        </div>
                                        
                                        <div className="flex items-center gap-2 mt-3 text-sm text-muted-foreground">
                                            <Phone className="h-4 w-4" />
                                            <span>{user.telefono || "No registrado"}</span>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-border">
                                    <Link href={`/users/edit/${user.id}`}>
                                        <Button variant="ghost" size="sm">
                                            <Edit className="h-4 w-4 mr-1" />
                                            Editar
                                        </Button>
                                    </Link>
                                    <Button 
                                        variant="ghost" 
                                        size="sm"
                                        onClick={() => handleDelete(user.id)}
                                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                    >
                                        <Trash2 className="h-4 w-4 mr-1" />
                                        Eliminar
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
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
