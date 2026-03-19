"use client"

import type React from "react"
import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/router"
import Link from "next/link"
import {
    ArrowLeft,
    Loader2,
    User,
    Lock,
    Phone,
    Shield,
    Briefcase,
    CheckCircle,
    X,
} from "lucide-react"
import { roleService, userService } from "@/services/users.service"
import GeneralLayout from "@/components/GeneralLayout"

interface Rol {
    id: number
    nombre: string
}

// ──────────────────────────────────────────────
// SuccessToast Component
// ──────────────────────────────────────────────
interface ToastProps {
    message: string
    onClose: () => void
}

function SuccessToast({ message, onClose }: ToastProps) {
    useEffect(() => {
        const timer = setTimeout(onClose, 3500)
        return () => clearTimeout(timer)
    }, [onClose])

    return (
        <div
            className="fixed top-6 right-6 z-50"
            style={{ animation: "slideIn 0.3s ease-out forwards" }}
        >
            <div className="flex items-center gap-3 bg-white border border-teal-200 shadow-2xl rounded-xl px-5 py-4 min-w-[300px] max-w-sm">
                <div className="flex-shrink-0 bg-teal-100 rounded-full p-1.5">
                    <CheckCircle className="h-5 w-5 text-teal-600" />
                </div>
                <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-800">¡Éxito!</p>
                    <p className="text-sm text-gray-500">{message}</p>
                </div>
                <button
                    onClick={onClose}
                    className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
            {/* Barra de progreso */}
            <div className="h-1 bg-teal-100 rounded-b-xl overflow-hidden mx-0.5 -mt-0.5">
                <div
                    className="h-full bg-teal-500 rounded-b-xl"
                    style={{ animation: "progressBar 3.5s linear forwards" }}
                />
            </div>

            {/* Keyframes inline */}
            <style>{`
                @keyframes slideIn {
                    from { opacity: 0; transform: translateX(110%); }
                    to   { opacity: 1; transform: translateX(0); }
                }
                @keyframes progressBar {
                    from { width: 100%; }
                    to   { width: 0%; }
                }
            `}</style>
        </div>
    )
}

// ──────────────────────────────────────────────
// CreateUserPage
// ──────────────────────────────────────────────
function CreateUserPage() {
    const router = useRouter()
    const [formData, setFormData] = useState({
        nombre: "",
        apellido: "",
        username: "",
        password: "",
        telefono: "",
        rolId: "",
        tipoPersonal: "",
    })
    const [roles, setRoles] = useState<Rol[]>([])
    const [loading, setLoading] = useState(false)
    const [rolesLoading, setRolesLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isTipoPersonalEnabled, setIsTipoPersonalEnabled] = useState(false)
    const [showToast, setShowToast] = useState(false)

    useEffect(() => {
        const fetchRoles = async () => {
            setRolesLoading(true)
            try {
                const data = await roleService.getRoles()
                setRoles(data)
                if (data.length > 0) {
                    setFormData((prev) => ({ ...prev, rolId: String(data[0].id) }))
                }
            } catch (err: any) {
                console.error("Error fetching roles:", err)
                setError(err.message || "No se pudieron cargar los roles.")
                if (err.message.includes("token")) {
                    router.push("/")
                }
            } finally {
                setRolesLoading(false)
            }
        }
        fetchRoles()
    }, [])

    // Habilitar campo tipoPersonal si el rol es "Usuario"
    useEffect(() => {
        const rolSeleccionado = roles.find((r) => String(r.id) === formData.rolId)
        if (rolSeleccionado?.nombre?.toLowerCase() === "usuario") {
            setIsTipoPersonalEnabled(true)
        } else {
            setIsTipoPersonalEnabled(false)
            setFormData((prev) => ({ ...prev, tipoPersonal: "" }))
        }
    }, [formData.rolId, roles])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleCloseToast = useCallback(() => {
        setShowToast(false)
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            await userService.createUser({
                ...formData,
                rolId: Number(formData.rolId),
            })

            setShowToast(true)
            setTimeout(() => router.push("/users"), 3500)
        } catch (err: any) {
            console.error("Error creating user:", err)
            setError(err.message || "No se pudo crear el usuario.")
            if (err.message.includes("token")) {
                router.push("/")
            }
        } finally {
            setLoading(false)
        }
    }

    if (rolesLoading) {
        return (
            <div className="flex justify-center items-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
                <span className="ml-2 text-teal-800">Cargando roles...</span>
            </div>
        )
    }

    if (error && !loading) {
        return (
            <div className="text-center text-red-600 p-4 bg-red-100 border border-red-400 rounded-lg">
                <p>Error: {error}</p>
                <button
                    onClick={() => router.reload()}
                    className="mt-4 px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700"
                >
                    Reintentar
                </button>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 py-8 px-4">

            {/* ── Toast de éxito ── */}
            {showToast && (
                <SuccessToast
                    message="Usuario creado exitosamente."
                    onClose={handleCloseToast}
                />
            )}

            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <Link
                        href="/users"
                        className="inline-flex items-center text-teal-600 hover:text-teal-700 transition-colors"
                    >
                        <ArrowLeft className="h-5 w-5 mr-2" />
                        <span className="font-medium">Volver a usuarios</span>
                    </Link>
                </div>

                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-teal-600 to-teal-700 px-8 py-6">
                        <h2 className="text-3xl font-bold text-white">Crear Nuevo Usuario</h2>
                        <p className="text-teal-100 mt-2">Complete la información del nuevo usuario</p>
                    </div>

                    <div className="p-8">
                        {error && (
                            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded">
                                <p className="font-medium">Error</p>
                                <p className="text-sm">{error}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-8">

                            {/* ── Información Personal ── */}
                            <div>
                                <div className="flex items-center mb-4">
                                    <User className="h-5 w-5 text-teal-600 mr-2" />
                                    <h3 className="text-lg font-semibold text-gray-800">Información Personal</h3>
                                </div>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pl-7">
                                    <div>
                                        <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-2">
                                            Nombre <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            id="nombre"
                                            name="nombre"
                                            value={formData.nombre}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg shadow-sm
                                                focus:ring-2 focus:ring-teal-500 focus:border-transparent
                                                bg-white text-gray-900 placeholder-gray-400"
                                            placeholder="Ingrese el nombre"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="apellido" className="block text-sm font-medium text-gray-700 mb-2">
                                            Apellido <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            id="apellido"
                                            name="apellido"
                                            value={formData.apellido}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg shadow-sm
                                                focus:ring-2 focus:ring-teal-500 focus:border-transparent
                                                bg-white text-gray-900 placeholder-gray-400"
                                            placeholder="Ingrese el apellido"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* ── Credenciales ── */}
                            <div>
                                <div className="flex items-center mb-4">
                                    <Lock className="h-5 w-5 text-teal-600 mr-2" />
                                    <h3 className="text-lg font-semibold text-gray-800">Credenciales de Acceso</h3>
                                </div>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pl-7">
                                    <div>
                                        <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                                            Nombre de Usuario <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            id="username"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg shadow-sm
                                                focus:ring-2 focus:ring-teal-500 focus:border-transparent
                                                bg-white text-gray-900 placeholder-gray-400"
                                            placeholder="Ingrese el username"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                                            Contraseña <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="password"
                                            id="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg shadow-sm
                                                focus:ring-2 focus:ring-teal-500 focus:border-transparent
                                                bg-white text-gray-900 placeholder-gray-400"
                                            placeholder="Ingrese la contraseña"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* ── Información Adicional ── */}
                            <div>
                                <div className="flex items-center mb-4">
                                    <Phone className="h-5 w-5 text-teal-600 mr-2" />
                                    <h3 className="text-lg font-semibold text-gray-800">Información Adicional</h3>
                                </div>
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 pl-7">
                                    {/* Teléfono */}
                                    <div>
                                        <label htmlFor="telefono" className="block text-sm font-medium text-gray-700 mb-2">
                                            Teléfono
                                        </label>
                                        <input
                                            type="text"
                                            id="telefono"
                                            name="telefono"
                                            value={formData.telefono}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg shadow-sm
                                                focus:ring-2 focus:ring-teal-500 focus:border-transparent
                                                bg-white text-gray-900 placeholder-gray-400"
                                            placeholder="Ingrese el teléfono (opcional)"
                                        />
                                    </div>

                                    {/* Rol */}
                                    <div>
                                        <label htmlFor="rolId" className="block text-sm font-medium text-gray-700 mb-2">
                                            Rol <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                            <select
                                                id="rolId"
                                                name="rolId"
                                                value={formData.rolId}
                                                onChange={handleChange}
                                                required
                                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg shadow-sm
                                                    focus:ring-2 focus:ring-teal-500 focus:border-transparent
                                                    bg-white text-gray-900 appearance-none"
                                            >
                                                {roles.map((rol) => (
                                                    <option key={rol.id} value={rol.id}>
                                                        {rol.nombre}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {/* Tipo de Personal */}
                                    <div>
                                        <label htmlFor="tipoPersonal" className="block text-sm font-medium text-gray-700 mb-2">
                                            Tipo de Personal <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                            <select
                                                id="tipoPersonal"
                                                name="tipoPersonal"
                                                value={formData.tipoPersonal}
                                                onChange={handleChange}
                                                required={isTipoPersonalEnabled}
                                                disabled={!isTipoPersonalEnabled}
                                                className={`w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg shadow-sm 
                                                    focus:ring-2 focus:ring-teal-500 focus:border-transparent 
                                                    text-gray-900 transition-all appearance-none 
                                                    ${!isTipoPersonalEnabled
                                                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                                    : "bg-white"
                                                }`}
                                            >
                                                <option value="">Seleccione...</option>
                                                <option value="paramedico">Paramédico</option>
                                                <option value="medico">Médico</option>
                                                <option value="conductor">Conductor</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* ── Botones ── */}
                            <div className="flex gap-4 pt-6 border-t border-gray-200">
                                <Link
                                    href="/users"
                                    className="flex-1 py-3 px-6 border-2 border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors text-center"
                                >
                                    Cancelar
                                </Link>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 py-3 px-6 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg font-medium hover:from-teal-700 hover:to-teal-800 focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 flex items-center justify-center"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                            Creando usuario...
                                        </>
                                    ) : (
                                        "Crear Usuario"
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

CreateUserPage.getLayout = (page: React.ReactElement) => {
    return <GeneralLayout>{page}</GeneralLayout>
}

export default CreateUserPage