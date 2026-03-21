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
    <div className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.04)] overflow-hidden">
      <div className="p-6 pb-2">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center">
            <BarChart3 className="w-4 h-4 text-teal-600" />
          </div>
          Resumen de Facturación
        </h3>
        <p className="text-sm text-gray-500 mt-1">Distribución por estado (millones COP)</p>
      </div>
      <div className="p-6 pt-0">
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datosGrafico} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis 
                dataKey="nombre" 
                stroke="#9ca3af" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="#9ca3af" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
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
                wrapperStyle={{ paddingTop: '20px' }}
              />
              <Bar dataKey="facturadas" fill="#10b981" name="Facturadas" radius={[6, 6, 0, 0]} />
              <Bar dataKey="rechazadas" fill="#f43f5e" name="Rechazadas" radius={[6, 6, 0, 0]} />
              <Bar dataKey="glosas" fill="#f59e0b" name="Glosas" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
