import { Factura } from "./Facturacion"

interface TablaFacturasProps {
  facturas: Factura[]
}

export default function TablaFacturas({ facturas }: TablaFacturasProps) {
  const getStatusBadge = (estado: Factura['estado']) => {
    const styles = {
      Facturada: 'bg-emerald-50 text-emerald-700 border-emerald-200/50',
      Rechazada: 'bg-rose-50 text-rose-700 border-rose-200/50',
      Glosa: 'bg-amber-50 text-amber-700 border-amber-200/50',
    }
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${styles[estado] || 'bg-gray-50 text-gray-700 border-gray-200'}`}>
        {estado}
      </span>
    )
  }

  const formatCurrency = new Intl.NumberFormat('es-CO', { 
    style: 'currency', 
    currency: 'COP', 
    minimumFractionDigits: 0 
  })

  if (facturas.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No hay facturas para mostrar
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Número</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Fecha</th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Valor</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Estado</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {facturas.map((factura) => (
            <tr key={factura.id} className="hover:bg-gray-50/50 transition-colors">
              <td className="px-4 py-3 font-medium text-gray-900">{factura.numero}</td>
              <td className="px-4 py-3 text-gray-500">{factura.fecha}</td>
              <td className="px-4 py-3 text-right font-semibold text-gray-900">
                {formatCurrency.format(factura.valor)}
              </td>
              <td className="px-4 py-3">{getStatusBadge(factura.estado)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
