"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/router"
import { PlusCircle, Edit, Trash2, Loader2, Users, Search, UserCircle, Phone, Shield, AlertCircle } from "lucide-react"
import GeneralLayout from "@/components/GeneralLayout"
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

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="text-center">
                    <Loader2 className="h-12 w-12 animate-spin text-teal-600 mx-auto" />
                    <p className="mt-4 text-lg text-teal-800 font-medium">Cargando usuarios...</p>
                </div>
            </div>
        )
    }

    if (!Array.isArray(users)) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 py-8 px-4">
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
                        <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">Error de Datos</h3>
                        <p className="text-gray-600 mb-6">Los datos de usuarios no son válidos.</p>
                        <button
                            onClick={fetchUsers}
                            className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium"
                        >
                            Reintentar
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 py-8 px-4">
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
                        <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">Error</h3>
                        <p className="text-gray-600 mb-6">{error}</p>
                        <button
                            onClick={fetchUsers}
                            className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium"
                        >
                            Reintentar
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 py-8 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
                    <div className="bg-gradient-to-r from-teal-600 to-teal-700 px-8 py-6">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div className="flex items-center">
                                <Users className="h-8 w-8 text-white mr-3" />
                                <div>
                                    <h2 className="text-3xl font-bold text-white">Gestión de Usuarios</h2>
                                    <p className="text-teal-100 mt-1">
                                        {filteredUsers.length} {filteredUsers.length === 1 ? 'usuario' : 'usuarios'} {searchTerm && 'encontrados'}
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/users/create"
                                className="inline-flex items-center justify-center px-6 py-3 bg-white text-teal-700 rounded-lg hover:bg-teal-50 transition-colors shadow-md font-medium"
                            >
                                <PlusCircle className="mr-2 h-5 w-5" />
                                Crear Nuevo Usuario
                            </Link>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="px-8 py-4 bg-gray-50 border-b border-gray-200">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Buscar por nombre, apellido, username o rol..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-gray-900"
                            />
                        </div>
                    </div>
                </div>

                {/* Users List */}
                {filteredUsers.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
                        <UserCircle className="h-20 w-20 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            {searchTerm ? 'No se encontraron usuarios' : 'No hay usuarios registrados'}
                        </h3>
                        <p className="text-gray-500 mb-6">
                            {searchTerm ? 'Intenta con otros términos de búsqueda' : 'Comienza creando tu primer usuario'}
                        </p>
                        {!searchTerm && (
                            <Link
                                href="/users/create"
                                className="inline-flex items-center px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium"
                            >
                                <PlusCircle className="mr-2 h-5 w-5" />
                                Crear Usuario
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {filteredUsers.map((user) => (
                            <div
                                key={user.id}
                                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden border border-gray-100"
                            >
                                <div className="bg-gradient-to-r from-teal-500 to-teal-600 px-6 py-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                                                <UserCircle className="h-8 w-8 text-teal-600" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-white">
                                                    {user.nombre} {user.apellido}
                                                </h3>
                                                <p className="text-teal-100 text-sm">@{user.username}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="px-6 py-4 space-y-3">
                                    <div className="flex items-center text-sm">
                                        <Shield className="h-4 w-4 text-gray-400 mr-2" />
                                        <span className="text-gray-600">Rol:</span>
                                        <span className="ml-auto font-medium text-gray-900 bg-teal-50 px-3 py-1 rounded-full text-xs">
                                            {user.rol?.nombre || "N/A"}
                                        </span>
                                    </div>

                                    <div className="flex items-center text-sm">
                                        <Phone className="h-4 w-4 text-gray-400 mr-2" />
                                        <span className="text-gray-600">Teléfono:</span>
                                        <span className="ml-auto font-medium text-gray-900">
                                            {user.telefono || "No registrado"}
                                        </span>
                                    </div>
                                </div>

                                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end space-x-2">
                                    <Link
                                        href={`/users/edit/${user.id}`}
                                        className="p-2 rounded-lg text-teal-600 hover:bg-teal-100 transition-colors"
                                        title="Editar usuario"
                                    >
                                        <Edit className="h-5 w-5" />
                                    </Link>
                                    <button
                                        onClick={() => handleDelete(user.id)}
                                        className="p-2 rounded-lg text-red-600 hover:bg-red-100 transition-colors"
                                        title="Eliminar usuario"
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

UsersPage.getLayout = (page: React.ReactElement) => {
    return <GeneralLayout>{page}</GeneralLayout>
}

export default UsersPage