import React, { useState, useEffect } from 'react';
import GeneralLayout from '@/components/GeneralLayout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, LineChart, Line } from 'recharts';
import dynamic from 'next/dynamic';
import { ArrowUpRight, ArrowDownRight, Activity, Ambulance, Users, Clock, MapPin, TrendingUp, Heart, FileText, Calendar, ChevronRight, MoreHorizontal } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
  color: 'teal' | 'rose' | 'emerald' | 'sky' | 'amber' | 'violet';
}

const colorStyles = {
  teal: {
    bg: 'bg-teal-50',
    icon: 'bg-teal-500',
    border: 'border-teal-500',
    text: 'text-teal-600',
  },
  rose: {
    bg: 'bg-rose-50',
    icon: 'bg-rose-500',
    border: 'border-rose-500',
    text: 'text-rose-600',
  },
  emerald: {
    bg: 'bg-emerald-50',
    icon: 'bg-emerald-500',
    border: 'border-emerald-500',
    text: 'text-emerald-600',
  },
  sky: {
    bg: 'bg-sky-50',
    icon: 'bg-sky-500',
    border: 'border-sky-500',
    text: 'text-sky-600',
  },
  amber: {
    bg: 'bg-amber-50',
    icon: 'bg-amber-500',
    border: 'border-amber-500',
    text: 'text-amber-600',
  },
  violet: {
    bg: 'bg-violet-50',
    icon: 'bg-violet-500',
    border: 'border-violet-500',
    text: 'text-violet-600',
  },
};

function StatCard({ title, value, change, changeType, icon: Icon, color }: StatCardProps) {
  const styles = colorStyles[color];
  
  return (
    <div className="group relative bg-white rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-lg hover:shadow-slate-200/50 hover:-translate-y-0.5 transition-all duration-300">
      {/* Left accent border */}
      <div className={`absolute left-0 top-4 bottom-4 w-1 ${styles.icon} rounded-r-full`} />
      
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
            <div className="flex items-center gap-1.5">
              {changeType === 'increase' && (
                <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50 border border-emerald-100">
                  <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-xs font-semibold text-emerald-600">{change}</span>
                </div>
              )}
              {changeType === 'decrease' && (
                <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-rose-50 border border-rose-100">
                  <ArrowDownRight className="w-3.5 h-3.5 text-rose-600" />
                  <span className="text-xs font-semibold text-rose-600">{change}</span>
                </div>
              )}
              {changeType === 'neutral' && (
                <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">{change}</span>
              )}
            </div>
          </div>
          <div className={`w-14 h-14 rounded-2xl ${styles.icon} flex items-center justify-center shadow-lg shadow-${color}-500/20`}>
            <Icon className="w-7 h-7 text-white" />
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardPage() {
  const [ambulances, setAmbulances] = useState<Ambulance[]>([]);
  const [emergencyData, setEmergencyData] = useState<{ mes: string; emergencias: number; traslados: number }[]>([]);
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
      { mes: 'Ene', emergencias: 65, traslados: 120 },
      { mes: 'Feb', emergencias: 59, traslados: 98 },
      { mes: 'Mar', emergencias: 80, traslados: 145 },
      { mes: 'Abr', emergencias: 81, traslados: 152 },
      { mes: 'May', emergencias: 56, traslados: 110 },
      { mes: 'Jun', emergencias: 55, traslados: 105 },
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
      value: ambulances.length || 12,
      change: '+5% vs ayer',
      changeType: 'increase' as const,
      icon: Ambulance,
      color: 'teal' as const,
    },
    {
      title: 'Emergencias Hoy',
      value: 8,
      change: '+2 esta hora',
      changeType: 'increase' as const,
      icon: Activity,
      color: 'rose' as const,
    },
    {
      title: 'Personal Activo',
      value: 25,
      change: '3 en descanso',
      changeType: 'neutral' as const,
      icon: Users,
      color: 'emerald' as const,
    },
    {
      title: 'Tiempo Respuesta',
      value: '8.5 min',
      change: '-2 min vs mes',
      changeType: 'increase' as const,
      icon: Clock,
      color: 'sky' as const,
    },
  ];

  const recentActivity = [
    { id: 1, type: 'traslado', patient: 'María García', time: 'Hace 15 min', status: 'completado' },
    { id: 2, type: 'emergencia', patient: 'Carlos Ruiz', time: 'Hace 32 min', status: 'en_curso' },
    { id: 3, type: 'traslado', patient: 'Ana Martínez', time: 'Hace 1 hora', status: 'completado' },
    { id: 4, type: 'emergencia', patient: 'Luis Pérez', time: 'Hace 2 horas', status: 'completado' },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
              <p className="text-slate-500 text-sm">Resumen de operaciones en tiempo real</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-sm font-semibold text-emerald-700">Sistema Operativo</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 text-slate-600">
            <Calendar className="w-4 h-4" />
            <span className="text-sm font-medium">{new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' })}</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Chart - Takes 2 columns */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Actividad Mensual</h3>
                <p className="text-sm text-slate-500">Emergencias y traslados últimos 6 meses</p>
              </div>
            </div>
            <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6">
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={emergencyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorEmergencias" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorTraslados" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis 
                    dataKey="mes" 
                    stroke="#94a3b8" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#ffffff',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 10px 40px -10px rgba(0, 0, 0, 0.2)',
                      padding: '12px 16px',
                    }}
                    labelStyle={{ color: '#0f172a', fontWeight: 600, marginBottom: '8px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="traslados" 
                    stroke="#0ea5e9" 
                    strokeWidth={2.5}
                    fillOpacity={1} 
                    fill="url(#colorTraslados)" 
                    name="Traslados"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="emergencias" 
                    stroke="#14b8a6" 
                    strokeWidth={2.5}
                    fillOpacity={1} 
                    fill="url(#colorEmergencias)" 
                    name="Emergencias"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            {/* Legend */}
            <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-teal-500" />
                <span className="text-sm text-slate-600">Emergencias</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-sky-500" />
                <span className="text-sm text-slate-600">Traslados</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Actividad Reciente</h3>
                <p className="text-sm text-slate-500">Últimos servicios</p>
              </div>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="px-6 py-4 hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    activity.type === 'emergencia' ? 'bg-rose-100' : 'bg-teal-100'
                  }`}>
                    {activity.type === 'emergencia' ? (
                      <Activity className={`w-5 h-5 ${activity.type === 'emergencia' ? 'text-rose-600' : 'text-teal-600'}`} />
                    ) : (
                      <Ambulance className="w-5 h-5 text-teal-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{activity.patient}</p>
                    <p className="text-xs text-slate-500">{activity.time}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    activity.status === 'completado' 
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {activity.status === 'completado' ? 'Completado' : 'En curso'}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="px-6 py-4 border-t border-slate-100">
            <button className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-teal-600 hover:text-teal-700 transition-colors">
              Ver toda la actividad
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Map Section */}
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Seguimiento de Ambulancias</h3>
              <p className="text-sm text-slate-500">Monitoreo en tiempo real de la flota</p>
            </div>
          </div>
          <div className="w-full sm:w-64">
            <Select onValueChange={handleAmbulanceSelect} value={selectedAmbulance || ''}>
              <SelectTrigger className="w-full h-11 bg-slate-50 border-slate-200 hover:bg-slate-100 transition-colors rounded-xl">
                <SelectValue placeholder="Seleccionar Ambulancia" />
              </SelectTrigger>
              <SelectContent>
                {ambulances.map((ambulance) => (
                  <SelectItem key={ambulance.id} value={ambulance.id}>
                    <div className="flex items-center gap-2">
                      <Ambulance className="w-4 h-4 text-teal-600" />
                      {ambulance.placa}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="h-[400px] w-full">
          <MapContainer key={mapKey} center={barranquillaCenterCoords} zoom={10} style={{ height: '100%', width: '100%' }}>
            <ChangeView center={barranquillaCenterCoords} zoom={10} />
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            {ambulanceRoute.length > 0 && (
              <>
                <Marker position={ambulanceRoute[0]}>
                  <Popup>Punto de Inicio</Popup>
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
  );
}

DashboardPage.getLayout = (page: React.ReactElement) => {
  return <GeneralLayout>{page}</GeneralLayout>;
};

export default DashboardPage;
