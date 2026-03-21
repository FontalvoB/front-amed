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
    <div className={`relative overflow-hidden rounded-xl bg-white border-l-4 ${borderColor} shadow-[0_2px_8px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.12),0_8px_24px_rgba(0,0,0,0.06)] transition-all duration-300`}>
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-gray-50/50 pointer-events-none" />
      <div className="relative p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-3xl font-bold text-gray-900 tracking-tight">{value}</p>
            <div className="flex items-center gap-1.5">
              {changeType === 'increase' && (
                <>
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50">
                    <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-xs font-semibold text-emerald-600">{change}</span>
                  </div>
                </>
              )}
              {changeType === 'decrease' && (
                <>
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50">
                    <ArrowDownRight className="w-3.5 h-3.5 text-red-600" />
                    <span className="text-xs font-semibold text-red-600">{change}</span>
                  </div>
                </>
              )}
              {changeType === 'neutral' && (
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{change}</span>
              )}
            </div>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconColor} shadow-sm`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </div>
    </div>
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
      iconColor: 'bg-teal-100 text-teal-600',
      borderColor: 'border-l-teal-500',
    },
    {
      title: 'Emergencias Activas',
      value: 3,
      change: '+2 hace una hora',
      changeType: 'increase' as const,
      icon: Activity,
      iconColor: 'bg-rose-100 text-rose-600',
      borderColor: 'border-l-rose-500',
    },
    {
      title: 'Personal Disponible',
      value: 25,
      change: '-3 desde ayer',
      changeType: 'decrease' as const,
      icon: Users,
      iconColor: 'bg-emerald-100 text-emerald-600',
      borderColor: 'border-l-emerald-500',
    },
    {
      title: 'Tiempo de Respuesta',
      value: '12 min',
      change: '-2 min vs mes anterior',
      changeType: 'increase' as const,
      icon: Clock,
      iconColor: 'bg-sky-100 text-sky-600',
      borderColor: 'border-l-sky-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Resumen de operaciones y métricas clave</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-sm font-medium text-emerald-700">Sistema Operativo</span>
        </div>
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
        <div className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="p-6 pb-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-teal-600" />
                  </div>
                  Emergencias por Mes
                </h3>
                <p className="text-sm text-gray-500 mt-1">Estadísticas de los últimos 6 meses</p>
              </div>
            </div>
          </div>
          <div className="p-6 pt-0">
            <div className="h-[320px] mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={emergencyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                  <XAxis 
                    dataKey="mes" 
                    stroke="#9ca3af" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#9ca3af" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                      padding: '12px 16px',
                    }}
                    labelStyle={{ color: '#111827', fontWeight: 600, marginBottom: '4px' }}
                    itemStyle={{ color: '#14b8a6' }}
                  />
                  <Bar 
                    dataKey="emergencias" 
                    fill="#14b8a6" 
                    radius={[6, 6, 0, 0]}
                    maxBarSize={50}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Map Card */}
        <div className="bg-white rounded-xl border border-gray-200/60 shadow-[0_2px_8px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="p-6 pb-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center">
                    <MapPin className="w-4 h-4 text-teal-600" />
                  </div>
                  Ruta de Ambulancia
                </h3>
                <p className="text-sm text-gray-500 mt-1">Seguimiento en tiempo real</p>
              </div>
            </div>
          </div>
          <div className="p-6 pt-4 space-y-4">
            <Select onValueChange={handleAmbulanceSelect} value={selectedAmbulance || ''}>
              <SelectTrigger className="w-full bg-gray-50 border-gray-200 hover:bg-gray-100 transition-colors">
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
            
            <div className="h-[280px] w-full rounded-xl overflow-hidden border border-gray-200 shadow-inner">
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
                    <Polyline positions={ambulanceRoute} color="#14b8a6" weight={4} />
                  </>
                )}
              </MapContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

DashboardPage.getLayout = (page: React.ReactElement) => {
  return <GeneralLayout>{page}</GeneralLayout>;
};

export default DashboardPage;
