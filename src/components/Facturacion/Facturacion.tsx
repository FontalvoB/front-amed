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
      container: 'border-l-primary',
      icon: 'bg-primary/10 text-primary',
    },
    success: {
      container: 'border-l-status-success',
      icon: 'bg-status-success/10 text-status-success',
    },
    warning: {
      container: 'border-l-status-warning',
      icon: 'bg-status-warning/10 text-status-warning',
    },
    error: {
      container: 'border-l-status-error',
      icon: 'bg-status-error/10 text-status-error',
    },
  }
  
  const styles = variantStyles[variant]

  return (
    <Card className={`border-l-4 ${styles.container}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold text-foreground">
              {formatCurrency.format(value)}
            </p>
            {change && (
              <div className="flex items-center gap-1.5">
                {changeType === 'up' && <ArrowUpRight className="w-4 h-4 text-status-success" />}
                {changeType === 'down' && <ArrowDownRight className="w-4 h-4 text-status-error" />}
                <span className={`text-sm font-medium ${changeType === 'up' ? 'text-status-success' : 'text-status-error'}`}>
                  {change}
                </span>
              </div>
            )}
          </div>
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${styles.icon}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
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
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Cargando datos de facturación...</p>
      </div>
    )
  }

  return (
    <ScrollArea className="h-[calc(100vh-8rem)] w-full">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Facturación</h1>
            <p className="text-muted-foreground text-sm mt-1">Gestión de facturas y reportes financieros</p>
          </div>
          <Badge variant="default" className="w-fit">
            <TrendingUp className="w-3 h-3 mr-1" />
            Actualizado
          </Badge>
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
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold">Detalle de Facturas</CardTitle>
              <CardDescription>Listado de facturas por estado</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="todas" className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-4">
                  <TabsTrigger value="todas">Todas</TabsTrigger>
                  <TabsTrigger value="facturadas">Facturadas</TabsTrigger>
                  <TabsTrigger value="rechazadas">Rechazadas</TabsTrigger>
                  <TabsTrigger value="glosas">Glosas</TabsTrigger>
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
            </CardContent>
          </Card>
        </div>
      </div>
    </ScrollArea>
  )
}
