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
      color: '#10b981'
    },
    { 
      name: 'Rechazadas', 
      value: facturas.filter(f => f.estado === 'Rechazada').reduce((sum, f) => sum + f.valor, 0),
      color: '#f43f5e'
    },
    { 
      name: 'Glosas', 
      value: facturas.filter(f => f.estado === 'Glosa').reduce((sum, f) => sum + f.valor, 0),
      color: '#f59e0b'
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
    <div className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.04)] overflow-hidden">
      <div className="p-6 pb-2">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center">
            <PieChartIcon className="w-4 h-4 text-teal-600" />
          </div>
          Distribución de Facturación
        </h3>
        <p className="text-sm text-gray-500 mt-1">Proporción por estado</p>
      </div>
      <div className="p-6 pt-0">
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={datosGrafico}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={95}
                paddingAngle={3}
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
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                  padding: '12px 16px',
                }}
                labelStyle={{ color: '#111827', fontWeight: 600 }}
              />
              <Legend 
                verticalAlign="bottom"
                height={36}
                formatter={(value: string) => (
                  <span style={{ color: '#374151', fontWeight: 500 }}>{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
