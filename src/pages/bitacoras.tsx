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
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Cargando bitácora...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-destructive" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Error</h3>
            <p className="text-muted-foreground mb-6">{error}</p>
            <Button onClick={() => window.location.reload()}>Reintentar</Button>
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
          <h1 className="text-2xl font-semibold text-foreground">Bitácora de Traslados</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {filtered.length} registros {search && `encontrados de ${entries.length} total`}
          </p>
        </div>
        <Button
          onClick={exportToExcel}
          disabled={exporting || !entries || entries.length === 0}
          variant="outline"
        >
          {exporting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Exportando...
            </>
          ) : (
            <>
              <Download className="h-4 w-4 mr-2" />
              Exportar a Excel
            </>
          )}
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar paciente, entidad, tipo traslado, diagnóstico..."
                className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary transition-all"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <select
                  value={filterYear}
                  onChange={e => { setFilterYear(e.target.value); setPage(1) }}
                  className="h-10 px-3 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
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
                className="h-10 px-3 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary"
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
        </CardContent>
      </Card>

      {/* Table */}
      {!entries || entries.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-1">No hay registros</h3>
            <p className="text-muted-foreground">No se encontraron entradas en la bitácora.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 border-b border-border">
                    <tr>
                      {HEADINGS.map(h => (
                        <th key={h} className="px-4 py-3 text-left font-medium text-muted-foreground whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {paginated.map((row, i) => {
                      const isOpen = openRows[row.no]
                      return (
                        <React.Fragment key={row.no}>
                          <motion.tr
                            custom={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0, transition: { delay: i * 0.03 } }}
                            className="hover:bg-muted/30 cursor-pointer transition-colors"
                            onClick={() => toggleRow(row.no)}
                          >
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.no || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.ordenServicioNo || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.movil || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.radioOperador || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.entidad || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.contacto || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground font-medium">{row.nombrePaciente || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.tipoDocumento || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.documento || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.nombreAcompanante || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{formatDate(row.fechaTraslado)}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.horaTraslado || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.origen || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.destino || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <Badge variant="neutral">{row.tipoTraslado || 'N/A'}</Badge>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.conductor || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.paramedico || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.diagnostico || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.codigo || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.mv || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground">{row.medico || 'N/A'}</td>
                            <td className="px-4 py-3 max-w-xs truncate text-muted-foreground">{row.observacion || 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-foreground font-medium">{row.valor || 'N/A'}</td>
                            <td className="px-4 py-3">
                              {isOpen
                                ? <ChevronUp className="h-5 w-5 text-primary"/>
                                : <ChevronDown className="h-5 w-5 text-muted-foreground"/>}
                            </td>
                          </motion.tr>
                        </React.Fragment>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              Mostrando {((page - 1) * pageSize) + 1} - {Math.min(page * pageSize, filtered.length)} de {filtered.length} registros
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(p-1,1))}
              >
                Anterior
              </Button>
              <span className="px-3 py-1 text-sm text-muted-foreground">
                Página {page} de {totalPages || 1}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page === totalPages || totalPages === 0}
                onClick={() => setPage(p => Math.min(p+1,totalPages))}
              >
                Siguiente
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

BitacoraPage.getLayout = (page: ReactElement) => <GeneralLayout>{page}</GeneralLayout>
