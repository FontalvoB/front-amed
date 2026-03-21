import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, AlertTriangle, DollarSign } from 'lucide-react'

interface ResumenCardProps {
  titulo: string
  valor: number
  icono: 'FileText' | 'AlertTriangle' | 'DollarSign'
  colorClase: string
}

const iconos = {
  FileText,
  AlertTriangle,
  DollarSign
}

const iconStyles = {
  FileText: 'bg-status-success/10 text-status-success',
  AlertTriangle: 'bg-status-error/10 text-status-error',
  DollarSign: 'bg-status-warning/10 text-status-warning',
}

export default function ResumenCard({ titulo, valor, icono, colorClase }: ResumenCardProps) {
  const IconoComponente = iconos[icono]
  const formatoMoneda = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 })
  const iconStyle = iconStyles[icono]

  return (
    <Card className="border-l-4 border-l-primary">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{titulo}</p>
            <p className="text-2xl font-bold text-foreground">
              {formatoMoneda.format(valor)}
            </p>
          </div>
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${iconStyle}`}>
            <IconoComponente className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
