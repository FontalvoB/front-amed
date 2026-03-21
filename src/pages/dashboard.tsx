import React, { useState, useEffect } from 'react';
import GeneralLayout from '@/components/GeneralLayout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import dynamic from 'next/dynamic';
import { ArrowUpRight, ArrowDownRight, Activity, Ambulance, Users, Clock, MapPin, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

// Dynamic import for map components
const MapContainer = dynamic(() => import('react-leaflet').then((mod) => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then((mod) => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then((mod) => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then((mod) => mod.Popup), { ssr: false });
const Polyline = dynamic(() => import('react-leaflet').then((mod) => mod.Polyline), { ssr: false });

const ChangeView = dynamic(() => 
    import('react-leaflet').then((mod) => {
      const { useMap } = mod;
      return function ChangeView({ center, zoom }: { center: [number, number], zoom: number }) {
        const map = useMap();
        map.setView(center, zoom);
        return null;
      };
    }),
    { ssr: false }
  );

interface Ambulance {
  id: string;
  placa: string;
}

interface StatCardProps {
  title: string;
  value: string | number;
  change: string;
  changeType: 'increase' | 'decrease' | 'neutral';
  icon: React.ElementType;
  iconColor: string;
  borderColor: string;
}

function StatCard({ title, value, change, changeType, icon: Icon, iconColor, borderColor }: StatCardProps) {
  return (
    <Card className={`relative overflow-hidden border-l-4 ${borderColor}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold text-foreground">{value}</p>
            <div className="flex items-center gap-1.5">
              {changeType === 'increase' && (
                <>
                  <ArrowUpRight className="w-4 h-4 text-status-success" />
                  <span className="text-sm text-status-success font-medium">{change}</span>
                </>
              )}
              {changeType === 'decrease' && (
                <>
                  <ArrowDownRight className="w-4 h-4 text-status-error" />
                  <span className="text-sm text-status-error font-medium">{change}</span>
                </>
              )}
              {changeType === 'neutral' && (
                <span className="text-sm text-muted-foreground">{change}</span>
              )}
            </div>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconColor}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DashboardPage() {
  const [ambulances, setAmbulances] = useState<Ambulance[]>([]);
  const [emergencyData, setEmergencyData] = useState<{ mes: string; emergencias: number; }[]>([]);
  const [selectedAmbulance, setSelectedAmbulance] = useState<string | null>(null);
  const [ambulanceRoute, setAmbulanceRoute] = useState<[number, number][]>([]);
  const [loading, setLoading] = useState(true);
  const [mapKey, setMapKey] = useState(0);
  
  const barranquillaCenterCoords: [number, number] = [10.9685, -74.7813];
  
  useEffect(() => {
    fetchAmbulances();
    fetchEmergencyData();
  }, []);

  const fetchAmbulances = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('https://amed.hypercode.com.co/api/ambulancia', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setAmbulances(data);
    } catch (error) {
      console.error('Error fetching ambulances:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmergencyData = () => {
    const data = [
      { mes: 'Ene', emergencias: 65 },
      { mes: 'Feb', emergencias: 59 },
      { mes: 'Mar', emergencias: 80 },
      { mes: 'Abr', emergencias: 81 },
      { mes: 'May', emergencias: 56 },
      { mes: 'Jun', emergencias: 55 },
    ];
    setEmergencyData(data);
  };

  const handleAmbulanceSelect = async (ambulanceId: string) => {
    setSelectedAmbulance(ambulanceId);
    const route = await fetchSimulatedRoute();
    setAmbulanceRoute(route);
    setMapKey(prevKey => prevKey + 1);
  };

  const fetchSimulatedRoute = async () => {
    const API_KEY = '5b3ce3597851110001cf6248a904ff409da54695a2742d31e07f3920';
    
    const atlanticoLocations = [
      [-74.7813, 10.9685], 
      [-74.8861, 10.9877], 
      [-74.7508, 10.8909], 
      [-74.9197, 10.8813], 
      [-74.7667, 10.7833], 
      [-74.8833, 10.7500]  
    ];

    const start = atlanticoLocations[Math.floor(Math.random() * atlanticoLocations.length)];
    let end;
    do {
      end = atlanticoLocations[Math.floor(Math.random() * atlanticoLocations.length)];
    } while (end === start);

    const startCoordinates = `${start[0]},${start[1]}`;
    const endCoordinates = `${end[0]},${end[1]}`;

    try {
      const response = await fetch(
        `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${API_KEY}&start=${startCoordinates}&end=${endCoordinates}`, 
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json, application/geo+json, application/gpx+xml, img/png; charset=utf-8'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Error en la respuesta de la API: ${response.statusText} (status: ${response.status})`);
      }

      const data = await response.json();

      if (!data.features || data.features.length === 0) {
        throw new Error('No se encontraron rutas en la respuesta de la API.');
      }

      const coordinates = data.features[0].geometry.coordinates;
      return coordinates.map((coord: [number, number]) => [coord[1], coord[0]]);
    } catch (error) {
      console.error('Error al obtener la ruta desde OpenRouteService:', error);
      return [];
    }
  };

  const stats = [
    {
      title: 'Total Ambulancias',
      value: ambulances.length,
      change: '+5% desde ayer',
      changeType: 'increase' as const,
      icon: Ambulance,
      iconColor: 'bg-primary/10 text-primary',
      borderColor: 'border-l-primary',
    },
    {
      title: 'Emergencias Activas',
      value: 3,
      change: '+2 hace una hora',
      changeType: 'increase' as const,
      icon: Activity,
      iconColor: 'bg-status-error/10 text-status-error',
      borderColor: 'border-l-status-error',
    },
    {
      title: 'Personal Disponible',
      value: 25,
      change: '-3 desde ayer',
      changeType: 'decrease' as const,
      icon: Users,
      iconColor: 'bg-status-success/10 text-status-success',
      borderColor: 'border-l-status-success',
    },
    {
      title: 'Tiempo de Respuesta',
      value: '12 min',
      change: '-2 min vs mes anterior',
      changeType: 'increase' as const,
      icon: Clock,
      iconColor: 'bg-status-info/10 text-status-info',
      borderColor: 'border-l-status-info',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Resumen de operaciones y métricas clave</p>
        </div>
        <Badge variant="success" dot className="w-fit">
          Sistema Operativo
        </Badge>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Emergency Chart */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Emergencias por Mes
                </CardTitle>
                <CardDescription>Estadísticas de los últimos 6 meses</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[320px] mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={emergencyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis 
                    dataKey="mes" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Bar 
                    dataKey="emergencias" 
                    fill="hsl(var(--primary))" 
                    radius={[4, 4, 0, 0]}
                    maxBarSize={50}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Map Card */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  Ruta de Ambulancia
                </CardTitle>
                <CardDescription>Seguimiento en tiempo real</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select onValueChange={handleAmbulanceSelect} value={selectedAmbulance || ''}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Seleccionar Ambulancia" />
              </SelectTrigger>
              <SelectContent>
                {ambulances.map((ambulance) => (
                  <SelectItem key={ambulance.id} value={ambulance.id}>
                    {ambulance.placa}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <div className="h-[280px] w-full rounded-lg overflow-hidden border border-border">
              <MapContainer key={mapKey} center={barranquillaCenterCoords} zoom={10} style={{ height: '100%', width: '100%' }}>
                <ChangeView center={barranquillaCenterCoords} zoom={10} />
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                />
                {ambulanceRoute.length > 0 && (
                  <>
                    <Marker position={ambulanceRoute[0]}>
                      <Popup>Inicio</Popup>
                    </Marker>
                    <Marker position={ambulanceRoute[ambulanceRoute.length - 1]}>
                      <Popup>Destino</Popup>
                    </Marker>
                    <Polyline positions={ambulanceRoute} color="hsl(173, 58%, 39%)" weight={4} />
                  </>
                )}
              </MapContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

DashboardPage.getLayout = (page: React.ReactElement) => {
  return <GeneralLayout>{page}</GeneralLayout>;
};

export default DashboardPage;
