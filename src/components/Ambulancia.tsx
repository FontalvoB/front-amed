'use client';
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { RefreshCcw, Plus, MapPin, List } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from '@/hooks/use-toast';
import { AmbulanciaStats } from './Ambulancias/AmbulanciaStats';
import { AmbulanciaFormModal } from './Ambulancias/AmbulanciaFormModal';
import { AmbulanciaList } from './Ambulancias/AmbulanciaList';
import { AmbulanciaSearch } from './Ambulancias/AmbulanciaSearch';
import { IAmbulancia, ITripulante, AmbulanciaFormData, ambulanciaService } from '@/services/ambulancia.service';

const MapWithNoSSR = dynamic(() => import('./MapComponent'), {
  ssr: false,
  loading: () => (
    <div className="h-[500px] w-full bg-gray-50 rounded-xl flex items-center justify-center border border-gray-200">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 border-4 border-teal-100 border-t-teal-500 rounded-full animate-spin mx-auto" />
        <p className="text-gray-500 text-sm font-medium">Cargando mapa...</p>
      </div>
    </div>
  )
});

const Ambulancia: React.FC = () => {
  const [busqueda, setBusqueda] = useState('');
  const [ambulancias, setAmbulancias] = useState<IAmbulancia[]>([]);
  const [ubicacionBuscada, setUbicacionBuscada] = useState<{ lat: number; lon: number } | null>(null);
  const [tripulantes, setTripulantes] = useState<ITripulante[]>([]);
  const [ambulanciaId, setAmbulanciaId] = useState<number | null>(null);
  const [ambulanciaCercana, setAmbulanciaCercana] = useState<IAmbulancia | null>(null);
  const [zoom, setZoom] = useState(13);
  const [lastUpdate, setLastUpdate] = useState<string>(new Date().toISOString());
  const [showAmbulanceModal, setShowAmbulanceModal] = useState(false);
  const [editingAmbulance, setEditingAmbulance] = useState<IAmbulancia | null>(null);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState<AmbulanciaFormData>({
    placa: '',
    tripulacion: [],
    estado: {
      id: '',
      estado: ''
    },
    ubicacionActual: '',
  });

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 600000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ambulanciasData, tripulantesData] = await Promise.all([
        ambulanciaService.getAmbulancias(),
        ambulanciaService.getTripulantes(),
      ]);
      setAmbulancias(ambulanciasData);
      setTripulantes(tripulantesData);
      setLastUpdate(new Date().toISOString());

      const tripulacion = await ambulanciaService.getFilteredTripulantes();
      if (tripulacion) {
        const id = tripulacion;
        setAmbulanciaId(id);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los datos",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editingAmbulance) {
        await ambulanciaService.updateAmbulancia(editingAmbulance.id, formData);
        toast({
          title: "Actualizado",
          description: "Ambulancia actualizada correctamente",
        });
      } else {
        await ambulanciaService.createAmbulancia(formData);
        toast({
          title: "Creado",
          description: "Ambulancia creada correctamente",
        });
      }
      setShowAmbulanceModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo guardar la ambulancia",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Está seguro de eliminar esta ambulancia?')) {
      setLoading(true);
      try {
        await ambulanciaService.deleteAmbulancia(id);
        toast({
          title: "Eliminado",
          description: "Ambulancia eliminada correctamente",
        });
        fetchData();
      } catch (error) {
        toast({
          title: "Error",
          description: "No se pudo eliminar la ambulancia",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      placa: '',
      tripulacion: [],
      estado: {
        id: '',
        estado: ''
      },
      ubicacionActual: '',
    });
    setEditingAmbulance(null);
  };

  const openEditModal = (ambulance: IAmbulancia) => {
    setEditingAmbulance(ambulance);
    setFormData({
      placa: ambulance.placa,
      tripulacion: ambulance.user,
      estado: ambulance.estado,
      ubicacionActual: ambulance.ubicacionActual,
      latitude: ambulance.latitude,
      longitude: ambulance.longitude,
    });
    setShowAmbulanceModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Sistema de Monitoreo</h1>
          <p className="text-gray-500 text-sm mt-1">Gestión y seguimiento de ambulancias en tiempo real</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-medium text-emerald-700">{ambulancias.length} unidades</span>
          </div>
          <button 
            onClick={fetchData} 
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-gray-700 font-medium text-sm shadow-sm hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 transition-all"
          >
            <RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Actualizando...' : 'Actualizar'}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <AmbulanciaStats ambulancia={ambulancias} />

      {/* Main Content */}
      <Tabs defaultValue="map" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 bg-gray-100/80 p-1 rounded-xl">
          <TabsTrigger value="map" className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-teal-600 data-[state=active]:shadow-sm rounded-lg">
            <MapPin className="w-4 h-4" />
            Mapa en Vivo
          </TabsTrigger>
          <TabsTrigger value="list" className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-teal-600 data-[state=active]:shadow-sm rounded-lg">
            <List className="w-4 h-4" />
            Lista de Unidades
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="map" className="mt-4">
          <div className="space-y-4">
            <AmbulanciaSearch ambulancia={ambulancias} />
            <div className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
              <div className="h-[500px] rounded-xl overflow-hidden">
                <MapWithNoSSR ambulancias={ambulancias} ambulanciaId={ambulanciaId || 0} />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="list" className="mt-4">
          <div className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.04)] overflow-hidden">
            <div className="flex flex-row items-center justify-between p-6 pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Estado de Unidades</h3>
                <p className="text-sm text-gray-500 mt-0.5">Listado completo de ambulancias y su estado actual</p>
              </div>
              <button 
                onClick={() => {
                  resetForm();
                  setShowAmbulanceModal(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 text-white font-medium text-sm shadow-sm hover:bg-teal-600 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Nueva Ambulancia
              </button>
            </div>
            <div className="p-6">
              <AmbulanciaList 
                ambulancias={ambulancias}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Modal */}
      <AmbulanciaFormModal
        show={showAmbulanceModal}
        onClose={() => {
          setShowAmbulanceModal(false);
          resetForm();
        }}
        onSubmit={handleSubmit}
        formData={formData}
        setFormData={setFormData}
        editingAmbulance={editingAmbulance}
        tripulantes={tripulantes}
        loading={loading}
      />
    </div>
  );
}

export default Ambulancia;
