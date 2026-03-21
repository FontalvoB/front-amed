import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Factura } from "./Facturacion"

interface TablaFacturasProps {
  facturas: Factura[]
}

export default function TablaFacturas({ facturas }: TablaFacturasProps) {
  const getStatusBadge = (estado: Factura['estado']) => {
    switch (estado) {
      case 'Facturada':
        return <Badge variant="success">Facturada</Badge>
      case 'Rechazada':
        return <Badge variant="error">Rechazada</Badge>
      case 'Glosa':
        return <Badge variant="warning">Glosa</Badge>
      default:
        return <Badge variant="neutral">{estado}</Badge>
    }
  }

  const formatCurrency = new Intl.NumberFormat('es-CO', { 
    style: 'currency', 
    currency: 'COP', 
    minimumFractionDigits: 0 
  })

  if (facturas.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No hay facturas para mostrar
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Número</TableHead>
          <TableHead>Fecha</TableHead>
          <TableHead className="text-right">Valor</TableHead>
          <TableHead>Estado</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {facturas.map((factura) => (
          <TableRow key={factura.id}>
            <TableCell className="font-medium">{factura.numero}</TableCell>
            <TableCell className="text-muted-foreground">{factura.fecha}</TableCell>
            <TableCell className="text-right font-medium">
              {formatCurrency.format(factura.valor)}
            </TableCell>
            <TableCell>{getStatusBadge(factura.estado)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
