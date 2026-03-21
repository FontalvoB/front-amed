'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { PieChart as PieChartIcon } from 'lucide-react'
import { Factura } from "./Facturacion"

interface GraficoPastelProps {
  facturas: Factura[]
}

export default function GraficoPastel({ facturas }: GraficoPastelProps) {
  const datosGrafico = [
    { 
      name: 'Facturadas', 
      value: facturas.filter(f => f.estado === 'Facturada').reduce((sum, f) => sum + f.valor, 0),
      color: 'hsl(var(--status-success))'
    },
    { 
      name: 'Rechazadas', 
      value: facturas.filter(f => f.estado === 'Rechazada').reduce((sum, f) => sum + f.valor, 0),
      color: 'hsl(var(--status-error))'
    },
    { 
      name: 'Glosas', 
      value: facturas.filter(f => f.estado === 'Glosa').reduce((sum, f) => sum + f.valor, 0),
      color: 'hsl(var(--status-warning))'
    },
  ]

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', { 
      style: 'currency', 
      currency: 'COP', 
      minimumFractionDigits: 0,
      notation: 'compact',
      compactDisplay: 'short'
    }).format(value)
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <PieChartIcon className="w-5 h-5 text-primary" />
          Distribución de Facturación
        </CardTitle>
        <CardDescription>Proporción por estado</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={datosGrafico}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                dataKey="value"
              >
                {datosGrafico.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color}
                    stroke="transparent"
                  />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => formatCurrency(value)}
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Legend 
                verticalAlign="bottom"
                height={36}
                formatter={(value: string) => (
                  <span style={{ color: 'hsl(var(--foreground))' }}>{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
