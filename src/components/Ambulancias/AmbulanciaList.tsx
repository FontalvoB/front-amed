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
    switch (estado.estado) {
      case 'Disponible':
        return <Badge variant="success" dot>{estado.estado}</Badge>
      case 'En servicio':
        return <Badge variant="warning" dot>{estado.estado}</Badge>
      case 'En mantenimiento':
        return <Badge variant="error" dot>{estado.estado}</Badge>
      default:
        return <Badge variant="neutral">{estado.estado}</Badge>
    }
  };

  if (ambulancias.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <Truck className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-1">No hay ambulancias</h3>
        <p className="text-sm text-muted-foreground">Agregue una nueva ambulancia para comenzar</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[450px] pr-4">
      <div className="space-y-3">
        {ambulancias.map((ambulancia) => (
          <div 
            key={ambulancia.id} 
            className="group p-4 rounded-xl border border-border bg-card hover:border-primary/20 hover:shadow-sm transition-all duration-200"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Truck className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-base font-semibold text-foreground">{ambulancia.placa}</h3>
                    {getStatusBadge(ambulancia.estado)}
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">
                        {ambulancia.user.map((tripulante) => 
                          `${tripulante.nombre} ${tripulante.apellido}`
                        ).join(', ') || 'Sin tripulación'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{ambulancia.ubicacionActual || 'Sin ubicación'}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>Actualizado: <ClientOnlyTimestamp timestamp={ambulancia.updatedAt} /></span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onEdit(ambulancia)}
                  className="text-muted-foreground hover:text-primary"
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onDelete(ambulancia.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
};
