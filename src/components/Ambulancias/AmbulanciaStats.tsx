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
      iconBg: 'bg-teal-100',
      iconColor: 'text-teal-600',
      borderColor: 'border-l-teal-500'
    },
    { 
      label: 'Disponibles',  
      value: ambulancia.filter(a => a.estado.estado === 'Disponible').length, 
      icon: CheckCircle, 
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      borderColor: 'border-l-emerald-500'
    },
    { 
      label: 'En Servicio', 
      value: ambulancia.filter(a => a.estado.estado === 'En servicio').length, 
      icon: Clock, 
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      borderColor: 'border-l-amber-500'
    },
    { 
      label: 'En Mantenimiento', 
      value: ambulancia.filter(a => a.estado.estado === 'En mantenimiento').length, 
      icon: Wrench, 
      iconBg: 'bg-rose-100',
      iconColor: 'text-rose-600',
      borderColor: 'border-l-rose-500'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <div key={index} className={`relative overflow-hidden rounded-xl bg-white border-l-4 ${stat.borderColor} shadow-[0_2px_8px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow duration-300`}>
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-gray-50/50 pointer-events-none" />
          <div className="relative p-5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900 tracking-tight">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.iconBg} shadow-sm`}>
                <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
