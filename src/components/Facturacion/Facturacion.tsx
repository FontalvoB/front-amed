'use client'

import React, { useState, useEffect } from 'react'
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, FileText, AlertTriangle, DollarSign, TrendingUp, ArrowUpRight, ArrowDownRight, Receipt, Calendar, Download, Filter } from 'lucide-react'
import ResumenGrafico from './Grafica'
import GraficoLineal from './GraficaLineal'
import GraficoPastel from './GraficoPastel'
import TablaFacturas from './Tabla'

export interface Factura {
  id: string
  numero: string
  fecha: string
  valor: number
  estado: 'Facturada' | 'Rechazada' | 'Glosa'
}

const obtenerDatosDian = async (): Promise<Factura[]> => {
  await new Promise(resolve => setTimeout(resolve, 1000))
  return [
    { id: '1', numero: 'F001', fecha: '2023-05-01', valor: 1000000, estado: 'Facturada' },
    { id: '2', numero: 'F002', fecha: '2023-05-02', valor: 1500000, estado: 'Facturada' },
    { id: '3', numero: 'F003', fecha: '2023-05-03', valor: 800000, estado: 'Rechazada' },
    { id: '4', numero: 'F004', fecha: '2023-05-04', valor: 2000000, estado: 'Glosa' },
    { id: '5', numero: 'F005', fecha: '2023-05-05', valor: 1200000, estado: 'Facturada' },
    { id: '6', numero: 'F006', fecha: '2023-05-06', valor: 900000, estado: 'Facturada' },
    { id: '7', numero: 'F007', fecha: '2023-05-07', valor: 1800000, estado: 'Glosa' },
  ]
}

interface SummaryCardProps {
  title: string
  value: number
  icon: React.ElementType
  color: 'teal' | 'emerald' | 'amber' | 'rose'
  change?: string
  changeType?: 'up' | 'down'
  subtitle?: string
}

const colorStyles = {
  teal: {
    bg: 'bg-teal-500',
    light: 'bg-teal-50',
    border: 'border-teal-500',
    text: 'text-teal-600',
  },
  emerald: {
    bg: 'bg-emerald-500',
    light: 'bg-emerald-50',
    border: 'border-emerald-500',
    text: 'text-emerald-600',
  },
  amber: {
    bg: 'bg-amber-500',
    light: 'bg-amber-50',
    border: 'border-amber-500',
    text: 'text-amber-600',
  },
  rose: {
    bg: 'bg-rose-500',
    light: 'bg-rose-50',
    border: 'border-rose-500',
    text: 'text-rose-600',
  },
}

function SummaryCard({ title, value, icon: Icon, color, change, changeType, subtitle }: SummaryCardProps) {
  const formatCurrency = new Intl.NumberFormat('es-CO', { 
    style: 'currency', 
    currency: 'COP', 
    minimumFractionDigits: 0 
  })
  
  const styles = colorStyles[color]

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-lg hover:shadow-slate-200/50 hover:-translate-y-0.5 transition-all duration-300 overflow-hidden">
      {/* Left accent */}
      <div className={`absolute left-0 top-4 bottom-4 w-1 ${styles.bg} rounded-r-full`} />
      
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <p className="text-2xl font-bold text-slate-900 tracking-tight">
              {formatCurrency.format(value)}
            </p>
            {change && (
              <div className="flex items-center gap-2">
                {changeType === 'up' && (
                  <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50 border border-emerald-100">
                    <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-xs font-semibold text-emerald-600">{change}</span>
                  </span>
                )}
                {changeType === 'down' && (
                  <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-rose-50 border border-rose-100">
                    <ArrowDownRight className="w-3.5 h-3.5 text-rose-600" />
                    <span className="text-xs font-semibold text-rose-600">{change}</span>
                  </span>
                )}
                {subtitle && (
                  <span className="text-xs text-slate-400">{subtitle}</span>
                )}
              </div>
            )}
          </div>
          <div className={`w-14 h-14 rounded-2xl ${styles.bg} flex items-center justify-center shadow-lg`}>
            <Icon className="w-7 h-7 text-white" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function FacturacionDian() {
  const [facturas, setFacturas] = useState<Factura[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const cargarDatos = async () => {
      setIsLoading(true)
      try {
        const datos = await obtenerDatosDian()
        setFacturas(datos)
      } catch (error) {
        console.error('Error al cargar los datos:', error)
      } finally {
        setIsLoading(false)
      }
    }

    cargarDatos()
  }, [])

  const totalFacturado = facturas.filter(f => f.estado === 'Facturada').reduce((sum, f) => sum + f.valor, 0)
  const totalRechazado = facturas.filter(f => f.estado === 'Rechazada').reduce((sum, f) => sum + f.valor, 0)
  const totalGlosa = facturas.filter(f => f.estado === 'Glosa').reduce((sum, f) => sum + f.valor, 0)

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/20 animate-pulse">
            <Receipt className="w-8 h-8 text-white" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
        <p className="text-slate-500 font-medium">Cargando datos de facturación...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
            <Receipt className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Facturación</h1>
            <p className="text-slate-500 text-sm">Gestión de facturas y reportes financieros</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 hover:border-slate-300 transition-all">
            <Filter className="w-4 h-4" />
            Filtros
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 hover:border-slate-300 transition-all">
            <Calendar className="w-4 h-4" />
            Este mes
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 text-white text-sm font-semibold shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
            <Download className="w-4 h-4" />
            Exportar
          </button>
        </div>
      </div>
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <SummaryCard 
          title="Total Facturado"
          value={totalFacturado}
          icon={FileText}
          color="emerald"
          change="+12.5%"
          changeType="up"
          subtitle="vs mes anterior"
        />
        <SummaryCard 
          title="Total Rechazado"
          value={totalRechazado}
          icon={AlertTriangle}
          color="rose"
          change="-3.2%"
          changeType="down"
          subtitle="vs mes anterior"
        />
        <SummaryCard 
          title="Total en Glosa"
          value={totalGlosa}
          icon={DollarSign}
          color="amber"
          change="+5.8%"
          changeType="up"
          subtitle="pendiente revisión"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ResumenGrafico facturas={facturas} />
        <GraficoLineal facturas={facturas} />
      </div>

      {/* Table and Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GraficoPastel facturas={facturas} />
        
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Detalle de Facturas</h3>
              <p className="text-sm text-slate-500 mt-0.5">Listado por estado</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
              {facturas.length} facturas
            </span>
          </div>
          <div className="p-6">
            <Tabs defaultValue="todas" className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-4 bg-slate-100 p-1 rounded-xl h-11">
                <TabsTrigger value="todas" className="data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm rounded-lg text-sm font-medium">
                  Todas
                </TabsTrigger>
                <TabsTrigger value="facturadas" className="data-[state=active]:bg-white data-[state=active]:text-emerald-600 data-[state=active]:shadow-sm rounded-lg text-sm font-medium">
                  Facturadas
                </TabsTrigger>
                <TabsTrigger value="rechazadas" className="data-[state=active]:bg-white data-[state=active]:text-rose-600 data-[state=active]:shadow-sm rounded-lg text-sm font-medium">
                  Rechazadas
                </TabsTrigger>
                <TabsTrigger value="glosas" className="data-[state=active]:bg-white data-[state=active]:text-amber-600 data-[state=active]:shadow-sm rounded-lg text-sm font-medium">
                  Glosas
                </TabsTrigger>
              </TabsList>
              <TabsContent value="todas">
                <TablaFacturas facturas={facturas} />
              </TabsContent>
              <TabsContent value="facturadas">
                <TablaFacturas facturas={facturas.filter(f => f.estado === 'Facturada')} />
              </TabsContent>
              <TabsContent value="rechazadas">
                <TablaFacturas facturas={facturas.filter(f => f.estado === 'Rechazada')} />
              </TabsContent>
              <TabsContent value="glosas">
                <TablaFacturas facturas={facturas.filter(f => f.estado === 'Glosa')} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  )
}
