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
    <div className="h-[500px] w-full bg-muted rounded-lg flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto" />
        <p className="text-muted-foreground text-sm">Cargando mapa...</p>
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
          <h1 className="text-2xl font-semibold text-foreground">Sistema de Monitoreo</h1>
          <p className="text-muted-foreground text-sm mt-1">Gestión y seguimiento de ambulancias en tiempo real</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success" dot className="hidden sm:flex">
            {ambulancias.length} unidades
          </Badge>
          <Button 
            onClick={fetchData} 
            variant="outline"
            size="sm"
            disabled={loading}
          >
            <RefreshCcw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Actualizando...' : 'Actualizar'}
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <AmbulanciaStats ambulancia={ambulancias} />

      {/* Main Content */}
      <Tabs defaultValue="map" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="map" className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Mapa en Vivo
          </TabsTrigger>
          <TabsTrigger value="list" className="flex items-center gap-2">
            <List className="w-4 h-4" />
            Lista de Unidades
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="map" className="mt-4">
          <div className="space-y-4">
            <AmbulanciaSearch ambulancia={ambulancias} />
            <Card>
              <CardContent className="p-0">
                <div className="h-[500px] rounded-lg overflow-hidden">
                  <MapWithNoSSR ambulancias={ambulancias} ambulanciaId={ambulanciaId || 0} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="list" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle className="text-lg font-semibold">Estado de Unidades</CardTitle>
                <CardDescription>Listado completo de ambulancias y su estado actual</CardDescription>
              </div>
              <Button 
                onClick={() => {
                  resetForm();
                  setShowAmbulanceModal(true);
                }}
                size="sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                Nueva Ambulancia
              </Button>
            </CardHeader>
            <CardContent>
              <AmbulanciaList 
                ambulancias={ambulancias}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
            </CardContent>
          </Card>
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
