"use client"

import React, {useState, useEffect, useMemo, ReactElement} from "react"
import GeneralLayout from "@/components/GeneralLayout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2, ChevronDown, ChevronUp, Download, Search, FileText, Calendar, Filter } from "lucide-react"
import { motion } from "framer-motion"
import { bitacoraService, IBitacoraEntry } from '@/services/bitacoras.service';
import * as XLSX from 'xlsx';

const HEADINGS = [
  "#",
  "Nro. servicio",
  "Móvil",
  "Radio Operador",
  "Entidad",
  "Contacto",
  "Nombre Completo del Paciente",
  "Tipo Documento",
  "Documento",
  "Nombre del Acompañante",
  "Fecha de Traslado",
  "Hora de Traslado",
  "Origen del Traslado",
  "Destino del Servicio",
  "Tipo Traslado",
  "Conductor",
  "Paramédico",
  "Diagnóstico",
  "Código",
  "MV",
  "Médico",
  "Observación",
  "Valor",
]

export default function BitacoraPage() {
  const [entries, setEntries] = useState<IBitacoraEntry[]>([]) 
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [openRows, setOpenRows] = useState<{[key: number]: boolean}>({})
  const [exporting, setExporting] = useState(false)
  const [filterMonth, setFilterMonth] = useState<string>("")
  const [filterYear, setFilterYear] = useState<string>("")

  const pageSize = 10

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A'
    const fecha = new Date(dateString)
    if (isNaN(fecha.getTime())) return 'N/A'
    return fecha.toISOString().split('T')[0]
  }

  useEffect(() => {
    const loadBitacoraEntries = async () => {
      try {
        setLoading(true)
        setError(null)
        const bitacoraData = await bitacoraService.getEntries()
        const safeData = Array.isArray(bitacoraData) ? bitacoraData : []
        setEntries(safeData)
      } catch (err) {
        console.error('Error loading bitacora entries:', err)
        setError('Error al cargar las entradas de la bitácora')
        setEntries([])
      } finally {
        setLoading(false)
      }
    }
    loadBitacoraEntries()
  }, [])

  const filtered = useMemo(() => {
    const safeEntries = Array.isArray(entries) ? entries : []
    let result = safeEntries

    if (search) {
      const term = search.toLowerCase()
      result = result.filter((r) =>
        [r.nombrePaciente, r.entidad, r.tipoTraslado, r.diagnostico]
          .filter(Boolean)
          .some((f) => f.toLowerCase().includes(term))
      )
    }

    if (filterYear) {
      result = result.filter((r) => {
        const fecha = new Date(r.fechaTraslado)
        return fecha.getFullYear().toString() === filterYear
      })
    }

    if (filterMonth) {
      result = result.filter((r) => {
        const fecha = new Date(r.fechaTraslado)
        return (fecha.getMonth() + 1).toString().padStart(2, "0") === filterMonth
      })
    }

    return result
  }, [entries, search, filterMonth, filterYear])

  const totalPages = Math.ceil(filtered.length / pageSize)
  const paginated = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page]
  )

  const toggleRow = (no: number) =>
    setOpenRows(prev => ({ ...prev, [no]: !prev[no] }))

  const exportToExcel = async () => {
    try {
      setExporting(true)
      const dataToExport = filtered.map(entry => ({
        '#': entry.no || 'N/A',
        'Nro. servicio': entry.ordenServicioNo || 'N/A',
        'Móvil': entry.movil || 'N/A',
        'Radio Operador': entry.radioOperador || 'N/A',
        'Entidad': entry.entidad || 'N/A',
        'Contacto': entry.contacto || 'N/A',
        'Nombre Completo del Paciente': entry.nombrePaciente || 'N/A',
        'Tipo Documento': entry.tipoDocumento || 'N/A',
        'Documento': entry.documento || 'N/A',
        'Nombre del Acompañante': entry.nombreAcompanante || 'N/A',
        'Fecha de Traslado': entry.fechaTraslado || 'N/A',
        'Hora de Traslado': entry.horaTraslado || 'N/A',
        'Origen del Traslado': entry.origen || 'N/A',
        'Destino del Servicio': entry.destino || 'N/A',
        'Tipo Traslado': entry.tipoTraslado || 'N/A',
        'Conductor': entry.conductor || 'N/A',
        'Paramédico': entry.paramedico || 'N/A',
        'Diagnóstico': entry.diagnostico || 'N/A',
        'Código': entry.codigo || 'N/A',
        'MV': entry.mv || 'N/A',
        'Médico': entry.medico || 'N/A',
        'Observación': entry.observacion || 'N/A',
        'Valor': entry.valor || 'N/A',
      }))

      const worksheet = XLSX.utils.json_to_sheet(dataToExport)
      const workbook = XLSX.utils.book_new()
      worksheet['!cols'] = [
        { width: 8 }, { width: 15 }, { width: 20 }, { width: 15 },
        { width: 30 }, { width: 15 }, { width: 15 }, { width: 25 },
        { width: 15 }, { width: 15 }, { width: 25 }, { width: 25 },
        { width: 15 }, { width: 20 }, { width: 20 }, { width: 30 },
        { width: 10 }, { width: 10 }, { width: 20 }, { width: 30 },
        { width: 12 }
      ]
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Bitácora de Traslados')
      const now = new Date()
      const dateStr = now.toISOString().split('T')[0]
      const timeStr = now.toTimeString().split(' ')[0].replace(/:/g, '-')
      const fileName = `bitacora-traslados-${dateStr}-${timeStr}.xlsx`
      XLSX.writeFile(workbook, fileName)
    } catch (error) {
      console.error('Error al exportar a Excel:', error)
      setError('Error al exportar los datos a Excel')
    } finally {
      setExporting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] gap-4">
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
        <p className="text-slate-500 font-medium">Cargando bitácora de traslados...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200/60 shadow-[0_4px_12px_rgba(0,0,0,0.08)] p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center mx-auto mb-4">
            <FileText className="h-8 w-8 text-rose-500" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">Error</h3>
          <p className="text-gray-500 mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-teal-500 text-white font-medium text-sm hover:bg-teal-600 transition-colors shadow-sm"
          >
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Bitácora de Traslados</h1>
            <p className="text-slate-500 text-sm mt-0.5">
              <span className="font-semibold text-teal-600">{filtered.length}</span> registros {search && `encontrados de ${entries.length} total`}
            </p>
          </div>
        </div>
        <button
          onClick={exportToExcel}
          disabled={exporting || !entries || entries.length === 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold text-sm shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          {exporting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Exportando...
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Exportar a Excel
            </>
          )}
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar paciente, entidad, tipo traslado, diagnóstico..."
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 focus:bg-white transition-all"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <select
                value={filterYear}
                onChange={e => { setFilterYear(e.target.value); setPage(1) }}
                className="h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 focus:bg-white cursor-pointer"
              >
                <option value="">Todos los años</option>
                <option value="2023">2023</option>
                <option value="2024">2024</option>
                <option value="2025">2025</option>
              </select>
            </div>

            <select
              value={filterMonth}
              onChange={e => { setFilterMonth(e.target.value); setPage(1) }}
              className="h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 focus:bg-white cursor-pointer"
            >
              <option value="">Todos los meses</option>
              <option value="01">Enero</option>
              <option value="02">Febrero</option>
              <option value="03">Marzo</option>
              <option value="04">Abril</option>
              <option value="05">Mayo</option>
              <option value="06">Junio</option>
              <option value="07">Julio</option>
              <option value="08">Agosto</option>
              <option value="09">Septiembre</option>
              <option value="10">Octubre</option>
              <option value="11">Noviembre</option>
              <option value="12">Diciembre</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      {!entries || entries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200/60 shadow-[0_4px_12px_rgba(0,0,0,0.04)] py-16 text-center">
          <div className="w-20 h-20 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-5">
            <FileText className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No hay registros</h3>
          <p className="text-gray-500">No se encontraron entradas en la bitácora.</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gradient-to-r from-gray-50 to-gray-100/80 border-b border-gray-200">
                    {HEADINGS.map(h => (
                      <th key={h} className="px-4 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                    <th className="px-4 py-3.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginated.map((row, i) => {
                    const isOpen = openRows[row.no]
                    return (
                      <React.Fragment key={row.no}>
                        <motion.tr
                          custom={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0, transition: { delay: i * 0.03 } }}
                          className="hover:bg-teal-50/50 cursor-pointer transition-colors duration-150"
                          onClick={() => toggleRow(row.no)}
                        >
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-600 font-medium">{row.no || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.ordenServicioNo || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.movil || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.radioOperador || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.entidad || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.contacto || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-900 font-semibold">{row.nombrePaciente || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.tipoDocumento || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.documento || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.nombreAcompanante || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{formatDate(row.fechaTraslado)}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.horaTraslado || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.origen || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.destino || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200/50">
                              {row.tipoTraslado || 'N/A'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.conductor || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.paramedico || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.diagnostico || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.codigo || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.mv || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-700">{row.medico || 'N/A'}</td>
                          <td className="px-4 py-3.5 max-w-xs truncate text-gray-500">{row.observacion || 'N/A'}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-gray-900 font-semibold">{row.valor || 'N/A'}</td>
                          <td className="px-4 py-3.5">
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${isOpen ? 'bg-teal-100' : 'bg-gray-100 hover:bg-gray-200'}`}>
                              {isOpen
                                ? <ChevronUp className="h-4 w-4 text-teal-600"/>
                                : <ChevronDown className="h-4 w-4 text-gray-500"/>}
                            </div>
                          </td>
                        </motion.tr>
                      </React.Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white rounded-xl border border-gray-200/60 shadow-[0_1px_3px_rgba(0,0,0,0.04)] px-5 py-4">
            <p className="text-sm text-gray-500">
              Mostrando <span className="font-medium text-gray-700">{((page - 1) * pageSize) + 1}</span> - <span className="font-medium text-gray-700">{Math.min(page * pageSize, filtered.length)}</span> de <span className="font-medium text-gray-700">{filtered.length}</span> registros
            </p>
            <div className="flex items-center gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(p-1,1))}
                className="px-4 py-2 rounded-lg bg-white border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Anterior
              </button>
              <div className="flex items-center gap-1 px-3">
                <span className="w-8 h-8 rounded-lg bg-teal-500 text-white flex items-center justify-center text-sm font-semibold shadow-sm">
                  {page}
                </span>
                <span className="text-gray-400 text-sm">de</span>
                <span className="text-gray-600 text-sm font-medium">{totalPages || 1}</span>
              </div>
              <button
                disabled={page === totalPages || totalPages === 0}
                onClick={() => setPage(p => Math.min(p+1,totalPages))}
                className="px-4 py-2 rounded-lg bg-white border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Siguiente
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

BitacoraPage.getLayout = (page: ReactElement) => <GeneralLayout>{page}</GeneralLayout>
