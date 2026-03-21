"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, Eye, Edit, Printer, Filter, Activity, Calendar, User, FileText, Shield, Pill, Ambulance, Clipboard } from "lucide-react"
import Link from "next/link"
import { type IAphDigital, type IAphDigitalFilters, aphDigitalService } from "@/services/aph-digital.service"
import GeneralLayout from "@/components/GeneralLayout";

export default function AphDigitalListPage() {
  const [formularios, setFormularios] = useState<IAphDigital[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filters, setFilters] = useState<IAphDigitalFilters>({})
  const [userRole, setUserRole] = useState<string | null>(null)

  useEffect(() => {
    loadFormularios()
  }, [filters])


    useEffect(() => {
        setUserRole(localStorage.getItem("role"))
    }, [])

  const loadFormularios = async () => {
    setLoading(true)
    const data = await aphDigitalService.getAphDigitals(filters)
    setFormularios(data)
    setLoading(false)
  }

  const filteredFormularios = formularios.filter(
    (form) =>
      form.nombrePaciente.toLowerCase().includes(searchTerm.toLowerCase()) ||
      form.numeroFormulario.toLowerCase().includes(searchTerm.toLowerCase()) ||
      form.placa.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getServiceType = (form: IAphDigital) => {
    if (form.ambulanciaBasica) return "Ambulancia Básica"
    if (form.medicalizado) return "Medicalizado"
    if (form.consultaMedica) return "Consulta Médica"
    return "No especificado"
  }

  const getServiceBadgeClass = (form: IAphDigital) => {
    if (form.ambulanciaBasica) return "medical-badge-primary"
    if (form.medicalizado) return "medical-badge-warning"
    if (form.consultaMedica) return "medical-badge-success"
    return "bg-muted text-muted-foreground border border-border"
  }

  return (
      <GeneralLayout>
    <div className="min-h-screen medical-bg-gradient">
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center animate-slide-in-up">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-sm">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Formularios APH Digital</h1>
              <p className="text-gray-500">Gestión de formularios pre-hospitalarios</p>
            </div>
          </div>
          <Link href="/aph-digital/create">
            <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold text-sm shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
              <Plus className="h-4 w-4" />
              Nuevo Formulario
            </button>
          </Link>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-fade-in">
          <div className="relative overflow-hidden rounded-xl bg-white border-l-4 border-l-teal-500 shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Total</p>
                <p className="text-2xl font-bold text-gray-900">{formularios.length}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-teal-100 flex items-center justify-center">
                <FileText className="h-5 w-5 text-teal-600" />
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl bg-white border-l-4 border-l-sky-500 shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Ambulancia</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formularios.filter((f) => f.ambulanciaBasica).length}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center">
                <Ambulance className="h-5 w-5 text-sky-600" />
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl bg-white border-l-4 border-l-amber-500 shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Medicalizado</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formularios.filter((f) => f.medicalizado).length}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <Pill className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl bg-white border-l-4 border-l-emerald-500 shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Consulta</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formularios.filter((f) => f.consultaMedica).length}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                <Activity className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Búsqueda */}
        <div className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-5 animate-slide-in-up">
          <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2 mb-4">
            <Search className="h-5 w-5 text-teal-600" />
            Buscar y Filtrar
          </h3>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  placeholder="Buscar por paciente, número de formulario o placa..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 focus:bg-white transition-all"
                />
              </div>
            </div>
            <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-700 font-medium text-sm hover:bg-gray-50 hover:border-gray-300 transition-all">
              <Filter className="h-4 w-4" />
              Filtros
            </button>
          </div>
        </div>

        {/* Lista de formularios */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/20 animate-pulse">
                  <FileText className="w-8 h-8 text-white" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <p className="text-slate-500 font-medium">Cargando formularios APH...</p>
            </div>
          ) : filteredFormularios.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.04)] py-16 text-center">
              <div className="w-14 h-14 mx-auto rounded-xl bg-gray-100 flex items-center justify-center mb-4">
                <FileText className="h-7 w-7 text-gray-400" />
              </div>
              <p className="text-gray-600 font-medium text-lg">No se encontraron formularios</p>
              <p className="text-gray-400 text-sm mt-1.5">
                Intenta ajustar los filtros de búsqueda o crear un nuevo formulario
              </p>
            </div>
          ) : (
            filteredFormularios.map((formulario, index) => (
              <div
                key={formulario.id}
                className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all p-6 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-teal-100 flex items-center justify-center">
                        <User className="h-4 w-4 text-teal-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900">{formulario.nombrePaciente}</h3>
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                        formulario.ambulanciaBasica 
                          ? 'bg-teal-100 text-teal-700 border border-teal-200' 
                          : formulario.medicalizado 
                            ? 'bg-amber-100 text-amber-700 border border-amber-200'
                            : formulario.consultaMedica 
                              ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                              : 'bg-gray-100 text-gray-600 border border-gray-200'
                      }`}>
                        {getServiceType(formulario)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="bg-gray-50/80 rounded-lg px-3 py-2.5 border border-gray-100">
                        <div className="flex items-center gap-1.5 mb-1">
                          <FileText className="h-3 w-3 text-teal-600" />
                          <span className="text-xs font-medium text-gray-500">Formulario</span>
                        </div>
                        <p className="text-sm font-semibold text-gray-900">{formulario.numeroFormulario}</p>
                      </div>

                      <div className="bg-gray-50/80 rounded-lg px-3 py-2.5 border border-gray-100">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Clipboard className="h-3 w-3 text-teal-600" />
                          <span className="text-xs font-medium text-gray-500">Placa</span>
                        </div>
                        <p className="text-sm font-semibold text-gray-900">{formulario.placa}</p>
                      </div>

                      <div className="bg-gray-50/80 rounded-lg px-3 py-2.5 border border-gray-100">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Calendar className="h-3 w-3 text-teal-600" />
                          <span className="text-xs font-medium text-gray-500">Fecha</span>
                        </div>
                        <p className="text-sm font-semibold text-gray-900">
                          {new Date(formulario.fecha).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="bg-gray-50/80 rounded-lg px-3 py-2.5 border border-gray-100">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Shield className="h-3 w-3 text-teal-600" />
                          <span className="text-xs font-medium text-gray-500">EPS</span>
                        </div>
                        <p className="text-sm font-semibold text-gray-900">{formulario.eps || "No especificada"}</p>
                      </div>
                    </div>

                    {formulario.diagnostico && (
                      <div className="bg-gray-50/80 rounded-lg px-3 py-2.5 border border-gray-100">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Activity className="h-3 w-3 text-teal-600" />
                          <span className="text-xs font-medium text-gray-500">Diagnóstico</span>
                        </div>
                        <p className="text-sm text-gray-700 line-clamp-2">{formulario.diagnostico}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 ml-6">
                    <Link href={`/aph-digital/view/${formulario.id}`}>
                      <button className="w-9 h-9 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:-translate-y-0.5 transition-all">
                        <Eye className="h-4 w-4" />
                      </button>
                    </Link>
                    {userRole !== "Usuario" && (
                      <Link href={`/aph-digital/edit/${formulario.id}`}>
                        <button className="w-9 h-9 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:-translate-y-0.5 transition-all">
                          <Edit className="h-4 w-4" />
                        </button>
                      </Link>
                    )}
                    <Link href={`/aph-digital/print/${formulario.id}`}>
                      <button className="w-9 h-9 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:-translate-y-0.5 transition-all">
                        <Printer className="h-4 w-4" />
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
      </GeneralLayout>

  )
}
