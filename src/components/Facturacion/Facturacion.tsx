'use client'

import React, { useState, useEffect } from 'react'
import { ScrollArea } from "@/components/ui/scroll-area"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Loader2, FileText, AlertTriangle, DollarSign, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react'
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
  variant: 'primary' | 'success' | 'warning' | 'error'
  change?: string
  changeType?: 'up' | 'down'
}

function SummaryCard({ title, value, icon: Icon, variant, change, changeType }: SummaryCardProps) {
  const formatCurrency = new Intl.NumberFormat('es-CO', { 
    style: 'currency', 
    currency: 'COP', 
    minimumFractionDigits: 0 
  })
  
  const variantStyles = {
    primary: {
      container: 'border-l-teal-500',
      icon: 'bg-teal-100 text-teal-600',
    },
    success: {
      container: 'border-l-emerald-500',
      icon: 'bg-emerald-100 text-emerald-600',
    },
    warning: {
      container: 'border-l-amber-500',
      icon: 'bg-amber-100 text-amber-600',
    },
    error: {
      container: 'border-l-rose-500',
      icon: 'bg-rose-100 text-rose-600',
    },
  }
  
  const styles = variantStyles[variant]

  return (
    <div className={`relative overflow-hidden rounded-xl bg-white border-l-4 ${styles.container} shadow-[0_2px_8px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow duration-300`}>
      <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-gray-50/50 pointer-events-none" />
      <div className="relative p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-900 tracking-tight">
              {formatCurrency.format(value)}
            </p>
            {change && (
              <div className="flex items-center gap-1.5">
                {changeType === 'up' && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span className="text-xs font-semibold">{change}</span>
                  </span>
                )}
                {changeType === 'down' && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-600">
                    <ArrowDownRight className="w-3.5 h-3.5" />
                    <span className="text-xs font-semibold">{change}</span>
                  </span>
                )}
              </div>
            )}
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${styles.icon} shadow-sm`}>
            <Icon className="w-6 h-6" />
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
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="relative">
          <div className="w-14 h-14 rounded-full border-4 border-teal-100 border-t-teal-500 animate-spin" />
        </div>
        <p className="text-gray-500 font-medium">Cargando datos de facturación...</p>
      </div>
    )
  }

  return (
    <ScrollArea className="h-[calc(100vh-8rem)] w-full">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Facturación</h1>
            <p className="text-gray-500 text-sm mt-1">Gestión de facturas y reportes financieros</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-200">
            <TrendingUp className="w-3.5 h-3.5 text-teal-600" />
            <span className="text-sm font-medium text-teal-700">Actualizado</span>
          </div>
        </div>
        
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SummaryCard 
            title="Total Facturado"
            value={totalFacturado}
            icon={FileText}
            variant="success"
            change="+12.5%"
            changeType="up"
          />
          <SummaryCard 
            title="Total Rechazado"
            value={totalRechazado}
            icon={AlertTriangle}
            variant="error"
            change="-3.2%"
            changeType="down"
          />
          <SummaryCard 
            title="Total en Glosa"
            value={totalGlosa}
            icon={DollarSign}
            variant="warning"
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
          
          <div className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.04)] overflow-hidden">
            <div className="p-6 pb-3 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">Detalle de Facturas</h3>
              <p className="text-sm text-gray-500 mt-0.5">Listado de facturas por estado</p>
            </div>
            <div className="p-6">
              <Tabs defaultValue="todas" className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-4 bg-gray-100/80 p-1 rounded-lg">
                  <TabsTrigger value="todas" className="data-[state=active]:bg-white data-[state=active]:text-teal-600 data-[state=active]:shadow-sm rounded-md text-sm">Todas</TabsTrigger>
                  <TabsTrigger value="facturadas" className="data-[state=active]:bg-white data-[state=active]:text-teal-600 data-[state=active]:shadow-sm rounded-md text-sm">Facturadas</TabsTrigger>
                  <TabsTrigger value="rechazadas" className="data-[state=active]:bg-white data-[state=active]:text-teal-600 data-[state=active]:shadow-sm rounded-md text-sm">Rechazadas</TabsTrigger>
                  <TabsTrigger value="glosas" className="data-[state=active]:bg-white data-[state=active]:text-teal-600 data-[state=active]:shadow-sm rounded-md text-sm">Glosas</TabsTrigger>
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
    </ScrollArea>
  )
}
