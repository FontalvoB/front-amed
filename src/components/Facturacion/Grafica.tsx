'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { BarChart3 } from 'lucide-react'
import { Factura } from "./Facturacion"

interface ResumenGraficoProps {
  facturas: Factura[]
}

export default function ResumenGrafico({ facturas }: ResumenGraficoProps) {
  const datosGrafico = [
    {
      nombre: 'Mayo',
      facturadas: facturas.filter(f => f.estado === 'Facturada').reduce((sum, f) => sum + f.valor, 0) / 1000000,
      rechazadas: facturas.filter(f => f.estado === 'Rechazada').reduce((sum, f) => sum + f.valor, 0) / 1000000,
      glosas: facturas.filter(f => f.estado === 'Glosa').reduce((sum, f) => sum + f.valor, 0) / 1000000,
    },
  ]

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          Resumen de Facturación
        </CardTitle>
        <CardDescription>Distribución por estado (millones COP)</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datosGrafico} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis 
                dataKey="nombre" 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Legend 
                wrapperStyle={{ paddingTop: '20px' }}
              />
              <Bar dataKey="facturadas" fill="hsl(var(--status-success))" name="Facturadas" radius={[4, 4, 0, 0]} />
              <Bar dataKey="rechazadas" fill="hsl(var(--status-error))" name="Rechazadas" radius={[4, 4, 0, 0]} />
              <Bar dataKey="glosas" fill="hsl(var(--status-warning))" name="Glosas" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
