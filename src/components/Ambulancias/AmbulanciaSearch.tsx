import { useState } from 'react';
import { Search, AlertCircle, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { IAmbulancia, ambulanciaService } from '@/services/ambulancia.service';

interface AmbulanciaSearchProps {
  ambulancia: IAmbulancia[];
}

export const AmbulanciaSearch = ({ ambulancia }: AmbulanciaSearchProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [ambulanciaCercana, setAmbulanciaCercana] = useState<IAmbulancia | null>(null);
  const { toast } = useToast();

  const getStatusColor = (estado: string): string => ({
    'Disponible': 'bg-green-100 text-green-800',
    'En mantenimiento': 'bg-red-100 text-red-800',
    'En servicio': 'bg-yellow-100 text-yellow-800'
  }[estado] || 'bg-gray-100 text-gray-800');

  const buscarUbicacion = async () => {
    if (!busqueda.trim()) {
      toast({
        title: "Error",
        description: "Por favor ingresa una ubicación para buscar",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(busqueda)}`
      );
      const data = await response.json();

      if (data && data.length > 0) {
        const ubicacion = {
          latitude: parseFloat(data[0].lat),
          longitude: parseFloat(data[0].lon)
        };

        try {
          const result = await ambulanciaService.findNearestambulancia(
            ubicacion.latitude,
            ubicacion.longitude
          );
          
          setAmbulanciaCercana(result);
          
          if (result) {
            toast({
              title: "Éxito",
              description: "Se encontró la ambulancia más cercana",
            });
          }
        } catch (error) {
          toast({
            title: "Error",
            description: "Error al buscar ambulancia cercana",
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Error",
          description: "No se encontró la ubicación especificada",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al buscar la ubicación",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const buscarUbicacionActual = async () => {
    setIsLoading(true);
    
    if (!navigator.geolocation) {
      toast({
        title: "Error",
        description: "La geolocalización no está disponible en tu navegador",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const result = await ambulanciaService.findNearestambulancia(
            position.coords.latitude,
            position.coords.longitude
          );
          
          setAmbulanciaCercana(result);
          
          if (result) {
            toast({
              title: "Éxito",
              description: "Se encontró la ambulancia más cercana",
            });
          }
        } catch (error) {
          toast({
            title: "Error",
            description: "Error al buscar ambulancia cercana",
            variant: "destructive",
          });
        } finally {
          setIsLoading(false);
        }
      },
      () => {
        toast({
          title: "Error",
          description: "No se pudo obtener tu ubicación actual",
          variant: "destructive",
        });
        setIsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow duration-300 p-5 space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              placeholder="Ingresa una ubicación..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 focus:bg-white transition-all"
              onKeyPress={(e) => e.key === 'Enter' && buscarUbicacion()}
            />
          </div>
          <button
            onClick={buscarUbicacion}
            className="px-4 rounded-xl bg-teal-500 hover:bg-teal-600 text-white shadow-sm transition-colors disabled:opacity-50"
            disabled={isLoading}
          >
            <Search className="h-5 w-5" />
          </button>
        </div>
        
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-3 text-gray-400 font-medium">O</span>
          </div>
        </div>

        <button
          onClick={buscarUbicacionActual}
          className="w-full flex items-center justify-center gap-2 h-14 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-medium shadow-sm transition-colors disabled:opacity-50"
          disabled={isLoading}
        >
          <MapPin className="h-5 w-5" />
          {isLoading ? 'Buscando...' : 'Usar mi ubicación actual'}
        </button>
      </div>

      {ambulanciaCercana && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.15)] overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-teal-100 flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-teal-600" />
                </div>
                Ambulancia más cercana encontrada
              </h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 bg-teal-50/50 rounded-xl p-4 border border-teal-100">
                  <div>
                    <p className="text-sm font-medium text-teal-600">Placa</p>
                    <p className="font-bold text-gray-900">{ambulanciaCercana.placa}</p>
                  </div>
                  {ambulanciaCercana.distancia && (
                    <div>
                      <p className="text-sm font-medium text-teal-600">Distancia</p>
                      <p className="font-bold text-gray-900">
                        {ambulanciaCercana.distancia.toFixed(2)} km
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-teal-600">Estado</p>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(ambulanciaCercana.estado.estado)}`}>
                      {ambulanciaCercana.estado.estado}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm font-medium text-teal-600">Ubicación Actual</p>
                    <p className="font-semibold text-gray-900 flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-teal-500" />
                      {ambulanciaCercana.ubicacionActual}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setAmbulanciaCercana(null)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
