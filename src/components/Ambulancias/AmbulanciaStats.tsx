import { Card, CardContent } from "@/components/ui/card";
import { Ambulance, CheckCircle, Clock, Wrench } from 'lucide-react';
import { IAmbulancia } from '@/services/ambulancia.service';

interface AmbulanciaStatsProps {
  ambulancia: IAmbulancia[];
}

interface StatItem {
  label: string;
  value: number;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  borderColor: string;
}

export const AmbulanciaStats: React.FC<AmbulanciaStatsProps> = ({ ambulancia }) => {
  const stats: StatItem[] = [
    { 
      label: 'Total Ambulancias', 
      value: ambulancia.length, 
      icon: Ambulance, 
      iconBg: 'bg-primary/10',
      iconColor: 'text-primary',
      borderColor: 'border-l-primary'
    },
    { 
      label: 'Disponibles',  
      value: ambulancia.filter(a => a.estado.estado === 'Disponible').length, 
      icon: CheckCircle, 
      iconBg: 'bg-status-success/10',
      iconColor: 'text-status-success',
      borderColor: 'border-l-status-success'
    },
    { 
      label: 'En Servicio', 
      value: ambulancia.filter(a => a.estado.estado === 'En servicio').length, 
      icon: Clock, 
      iconBg: 'bg-status-warning/10',
      iconColor: 'text-status-warning',
      borderColor: 'border-l-status-warning'
    },
    { 
      label: 'En Mantenimiento', 
      value: ambulancia.filter(a => a.estado.estado === 'En mantenimiento').length, 
      icon: Wrench, 
      iconBg: 'bg-status-error/10',
      iconColor: 'text-status-error',
      borderColor: 'border-l-status-error'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <Card key={index} className={`border-l-4 ${stat.borderColor}`}>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <p className="text-3xl font-bold text-foreground">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.iconBg}`}>
                <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
