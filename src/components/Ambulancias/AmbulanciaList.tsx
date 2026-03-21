import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Truck, Edit, Trash2, User, MapPin, Clock } from 'lucide-react';
import { IAmbulancia, IEstadoAmbulancia } from '@/services/ambulancia.service';
import ClientOnlyTimestamp from '../ClientOnlyTimestamp';
import React from "react";

interface AmbulanciaListProps {
  ambulancias: IAmbulancia[];
  onEdit: (ambulancia: IAmbulancia) => void;
  onDelete: (id: number) => void;
}

export const AmbulanciaList: React.FC<AmbulanciaListProps> = ({
  ambulancias,
  onEdit,
  onDelete
}) => {
  const getStatusBadge = (estado: IEstadoAmbulancia) => {
    const styles = {
      'Disponible': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      'En servicio': 'bg-amber-50 text-amber-700 border-amber-200',
      'En mantenimiento': 'bg-rose-50 text-rose-700 border-rose-200',
    };
    const style = styles[estado.estado as keyof typeof styles] || 'bg-gray-50 text-gray-700 border-gray-200';
    
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${style}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
        {estado.estado}
      </span>
    );
  };

  if (ambulancias.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-20 h-20 rounded-2xl bg-gray-100 flex items-center justify-center mb-5">
          <Truck className="w-10 h-10 text-gray-400" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">No hay ambulancias</h3>
        <p className="text-gray-500">Agregue una nueva ambulancia para comenzar</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[450px] pr-4">
      <div className="space-y-3">
        {ambulancias.map((ambulancia) => (
          <div 
            key={ambulancia.id} 
            className="group p-4 rounded-xl border border-gray-200 bg-white hover:border-teal-200 hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-all duration-200"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Truck className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-base font-semibold text-gray-900">{ambulancia.placa}</h3>
                    {getStatusBadge(ambulancia.estado)}
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-500">
                      <User className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">
                        {ambulancia.user.map((tripulante) => 
                          `${tripulante.nombre} ${tripulante.apellido}`
                        ).join(', ') || 'Sin tripulación'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <MapPin className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{ambulancia.ubicacionActual || 'Sin ubicación'}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    <span>Actualizado: <ClientOnlyTimestamp timestamp={ambulancia.updatedAt} /></span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onEdit(ambulancia)}
                  className="p-2 rounded-lg text-gray-400 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(ambulancia.id)}
                  className="p-2 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
};
