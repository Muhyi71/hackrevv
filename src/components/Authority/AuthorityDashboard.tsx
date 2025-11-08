import { useState, useEffect } from 'react';
import { Bus, AlertTriangle, MapPin, TrendingUp, Users, Plus } from 'lucide-react';
import { supabase, LiveBusLocation, Route, Incident } from '../../lib/supabase';
import { getTranslation, Language } from '../../utils/translations';
import BusMap from '../Map/BusMap';
import RouteManager from './RouteManager';
import QRCodeGenerator from '../QR/QRCodeGenerator';
import { useToast } from '../Toast';

interface AuthorityDashboardProps {
  language: Language;
}

interface BusData {
  id?: string;
  bus_number: string;
  bus_type: 'standard' | 'express' | 'luxury';
  capacity: number;
  route_id: string;
  is_active: boolean;
}

export default function AuthorityDashboard({ language }: AuthorityDashboardProps) {
  const [buses, setBuses] = useState<LiveBusLocation[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'routes' | 'incidents' | 'qr' | 'buses'>(
    'overview'
  );
  const [stats, setStats] = useState({
    totalBuses: 0,
    activeBuses: 0,
    openIncidents: 0,
    totalRoutes: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showBusForm, setShowBusForm] = useState(false);
  const [newBus, setNewBus] = useState<BusData>({
    bus_number: '',
    bus_type: 'standard',
    capacity: 50,
    route_id: '',
    is_active: true,
  });
  const [allBuses, setAllBuses] = useState<any[]>([]);
  const toast = useToast();

  const t = (key: string) => getTranslation(language, key as any);

  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      await loadData();
      await loadAllBuses();
      setLoading(false);
    };

    initialize();

    const channel = supabase
      .channel('authority_updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'live_bus_locations',
        },
        () => {
          loadBuses();
          toast.info('Bus locations updated');
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'incidents',
        },
        () => {
          loadIncidents();
          toast.warning('New incident reported');
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadData = async () => {
    await Promise.all([loadBuses(), loadRoutes(), loadIncidents(), loadStats()]);
  };

  const loadBuses = async () => {
    const { data } = await supabase
      .from('live_bus_locations')
      .select(`
        *,
        buses (
          id,
          bus_number,
          bus_type,
          routes (
            id,
            route_number,
            route_name,
            color_code
          )
        )
      `)
      .order('updated_at', { ascending: false });

    if (data) setBuses(data as LiveBusLocation[]);
  };

  const loadRoutes = async () => {
    const { data } = await supabase.from('routes').select('*').order('route_number');

    if (data) setRoutes(data);
  };

  const loadIncidents = async () => {
    const { data } = await supabase
      .from('incidents')
      .select(`
        *,
        buses (
          bus_number,
          routes (
            route_number,
            route_name
          )
        )
      `)
      .eq('status', 'open')
      .order('created_at', { ascending: false });

    if (data) setIncidents(data as Incident[]);
  };

  const loadStats = async () => {
    const [busesRes, activeBusesRes, incidentsRes, routesRes] = await Promise.all([
      supabase.from('buses').select('id', { count: 'exact', head: true }),
      supabase.from('buses').select('id', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('incidents').select('id', { count: 'exact', head: true }).eq('status', 'open'),
      supabase.from('routes').select('id', { count: 'exact', head: true }),
    ]);

    setStats({
      totalBuses: busesRes.count || 0,
      activeBuses: activeBusesRes.count || 0,
      openIncidents: incidentsRes.count || 0,
      totalRoutes: routesRes.count || 0,
    });
  };

  const loadAllBuses = async () => {
    const { data } = await supabase
      .from('buses')
      .select(`
        *,
        routes (
          route_number,
          route_name
        )
      `)
      .order('bus_number');

    if (data) setAllBuses(data);
  };

  const createBus = async () => {
    if (!newBus.bus_number || !newBus.route_id) {
      toast.error('Please fill all required fields');
      return;
    }

    const { error } = await supabase.from('buses').insert([{
      bus_number: newBus.bus_number,
      bus_type: newBus.bus_type,
      capacity: newBus.capacity,
      route_id: newBus.route_id,
      is_active: newBus.is_active,
    }]);

    if (error) {
      toast.error('Failed to create bus', error.message);
    } else {
      toast.success(`Bus ${newBus.bus_number} created successfully!`);
      setShowBusForm(false);
      setNewBus({
        bus_number: '',
        bus_type: 'standard',
        capacity: 50,
        route_id: '',
        is_active: true,
      });
      loadAllBuses();
      loadStats();
    }
  };

  const toggleBusStatus = async (busId: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from('buses')
      .update({ is_active: !currentStatus })
      .eq('id', busId);

    if (error) {
      toast.error('Failed to update bus status');
    } else {
      toast.success('Bus status updated!');
      loadAllBuses();
      loadStats();
    }
  };

  const resolveIncident = async (incidentId: string) => {
    const { error } = await supabase
      .from('incidents')
      .update({
        status: 'resolved',
        resolved_at: new Date().toISOString(),
      })
      .eq('id', incidentId);

    if (error) {
      toast.error('Failed to resolve incident', error.message);
    } else {
      loadIncidents();
      loadStats();
      toast.success('Incident resolved successfully!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e1b382] via-[#c89666] to-[#e1b382]">
      {/* Enhanced Header with Stats - Sand Tan & Night Blue Theme */}
      <div className="bg-gradient-to-br from-[#2d545e] via-[#12343b] to-[#2d545e] text-[#e1b382] p-8 shadow-2xl border-b-4 border-[#e1b382]">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 flex items-center animate-fade-in">
            <Bus className="w-10 h-10 mr-4 text-[#e1b382]" />
            Transport Authority {t('dashboard')}
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            <div className="bg-gradient-to-br from-[#e1b382] to-[#c89666] text-[#12343b] rounded-2xl p-6 shadow-xl transform transition hover:scale-105 animate-scale-in border-2 border-[#2d545e]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold uppercase tracking-wide">Total Buses</p>
                  <p className="text-4xl font-bold mt-2">{stats.totalBuses}</p>
                  <p className="text-xs mt-1 opacity-80">Fleet size</p>
                </div>
                <Bus className="w-12 h-12 opacity-70" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#52a67d] to-[#3d8b5f] text-white rounded-2xl p-6 shadow-xl transform transition hover:scale-105 animate-scale-in border-2 border-[#2d545e]" style={{ animationDelay: '0.1s' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold uppercase tracking-wide">Active Now</p>
                  <p className="text-4xl font-bold mt-2 flex items-center">
                    {buses.length}
                    <span className="ml-2 w-3 h-3 bg-[#e1b382] rounded-full animate-pulse"></span>
                  </p>
                  <p className="text-xs mt-1 opacity-90">Live on routes</p>
                </div>
                <TrendingUp className="w-12 h-12 opacity-80" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#e89b9b] to-[#d97070] text-white rounded-2xl p-6 shadow-xl transform transition hover:scale-105 animate-scale-in border-2 border-[#2d545e]" style={{ animationDelay: '0.2s' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold uppercase tracking-wide">Open Incidents</p>
                  <p className="text-4xl font-bold mt-2">{stats.openIncidents}</p>
                  <p className="text-xs mt-1 opacity-90">Require attention</p>
                </div>
                <AlertTriangle className={`w-12 h-12 opacity-80 ${stats.openIncidents > 0 ? 'animate-pulse' : ''}`} />
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#6ba3b8] to-[#4a8ba0] text-white rounded-2xl p-6 shadow-xl transform transition hover:scale-105 animate-scale-in border-2 border-[#2d545e]" style={{ animationDelay: '0.3s' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold uppercase tracking-wide">Total Routes</p>
                  <p className="text-4xl font-bold mt-2">{stats.totalRoutes}</p>
                  <p className="text-xs mt-1 opacity-90">Active routes</p>
                </div>
                <MapPin className="w-12 h-12 opacity-80" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-[#2d545e] rounded-lg shadow-md mb-6 border-2 border-[#c89666]">
          <div className="flex border-b-2 border-[#e1b382]">
            {[
              { id: 'overview', label: 'Overview', icon: TrendingUp },
              { id: 'buses', label: 'Bus Management', icon: Bus },
              { id: 'routes', label: t('routes'), icon: MapPin },
              { id: 'incidents', label: t('incidents'), icon: AlertTriangle },
              { id: 'qr', label: 'QR Codes', icon: Users },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 px-6 py-4 font-bold transition ${
                  activeTab === tab.id
                    ? 'bg-[#e1b382] text-[#12343b] border-b-4 border-[#12343b]'
                    : 'text-[#e1b382] hover:bg-[#12343b]'
                }`}
              >
                <tab.icon className="inline w-5 h-5 mr-2" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#2d545e] rounded-lg shadow-md p-6 border-2 border-[#e1b382]">
              <h2 className="text-xl font-bold text-[#e1b382] mb-4">Live Fleet Map</h2>
              <div className="h-96 rounded-lg overflow-hidden border-2 border-[#c89666]">
                <BusMap buses={buses} />
              </div>
            </div>

            <div className="bg-[#2d545e] rounded-lg shadow-md p-6 border-2 border-[#e1b382]">
              <h2 className="text-xl font-bold text-[#e1b382] mb-4">Recent Incidents</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {incidents.length === 0 ? (
                  <p className="text-[#e1b382] text-center py-8">No open incidents</p>
                ) : (
                  incidents.slice(0, 5).map((incident) => (
                    <div
                      key={incident.id}
                      className="p-4 bg-[#12343b] border-2 border-[#c89666] rounded-lg hover:border-[#e1b382] transition"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center">
                            <AlertTriangle className="w-4 h-4 text-[#e89b9b] mr-2" />
                            <span className="font-bold text-[#e1b382]">
                              {t(incident.incident_type)}
                            </span>
                          </div>
                          <p className="text-sm text-[#c89666] mt-1">
                            {incident.buses?.bus_number} -{' '}
                            {incident.buses?.routes?.route_number}
                          </p>
                          {incident.description && (
                            <p className="text-sm text-[#e1b382] mt-1">{incident.description}</p>
                          )}
                        </div>
                        <button
                          onClick={() => resolveIncident(incident.id)}
                          className="ml-4 px-3 py-1 bg-gradient-to-r from-[#52a67d] to-[#3d8b5f] hover:from-[#3d8b5f] hover:to-[#52a67d] text-white text-sm font-bold rounded transition border-2 border-[#e1b382]"
                        >
                          Resolve
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'buses' && (
          <div className="space-y-6">
            <div className="bg-[#2d545e] rounded-lg shadow-md p-6 border-2 border-[#e1b382]">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-[#e1b382]">Bus Management</h2>
                <button
                  onClick={() => setShowBusForm(!showBusForm)}
                  className="px-6 py-3 bg-gradient-to-r from-[#e1b382] to-[#c89666] hover:from-[#c89666] hover:to-[#e1b382] text-[#12343b] font-bold rounded-lg transition transform hover:scale-105 border-2 border-[#12343b] flex items-center"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add New Bus
                </button>
              </div>

              {showBusForm && (
                <div className="mb-6 p-6 bg-[#12343b] rounded-lg border-2 border-[#c89666]">
                  <h3 className="text-xl font-bold text-[#e1b382] mb-4">Create New Bus</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[#e1b382] font-bold mb-2">Bus Number *</label>
                      <input
                        type="text"
                        value={newBus.bus_number}
                        onChange={(e) => setNewBus({ ...newBus, bus_number: e.target.value })}
                        className="w-full px-4 py-3 bg-[#2d545e] border-2 border-[#e1b382] rounded-lg text-[#e1b382] focus:outline-none focus:ring-2 focus:ring-[#c89666] font-bold"
                        placeholder="e.g., B-101"
                      />
                    </div>

                    <div>
                      <label className="block text-[#e1b382] font-bold mb-2">Bus Type *</label>
                      <select
                        value={newBus.bus_type}
                        onChange={(e) => setNewBus({ ...newBus, bus_type: e.target.value as any })}
                        className="w-full px-4 py-3 bg-[#2d545e] border-2 border-[#e1b382] rounded-lg text-[#e1b382] focus:outline-none focus:ring-2 focus:ring-[#c89666] font-bold"
                      >
                        <option value="standard">Standard</option>
                        <option value="express">Express</option>
                        <option value="luxury">Luxury</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[#e1b382] font-bold mb-2">Capacity *</label>
                      <input
                        type="number"
                        value={newBus.capacity}
                        onChange={(e) => setNewBus({ ...newBus, capacity: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-[#2d545e] border-2 border-[#e1b382] rounded-lg text-[#e1b382] focus:outline-none focus:ring-2 focus:ring-[#c89666] font-bold"
                        placeholder="50"
                        min="10"
                        max="100"
                      />
                    </div>

                    <div>
                      <label className="block text-[#e1b382] font-bold mb-2">Route *</label>
                      <select
                        value={newBus.route_id}
                        onChange={(e) => setNewBus({ ...newBus, route_id: e.target.value })}
                        className="w-full px-4 py-3 bg-[#2d545e] border-2 border-[#e1b382] rounded-lg text-[#e1b382] focus:outline-none focus:ring-2 focus:ring-[#c89666] font-bold"
                      >
                        <option value="">Select Route</option>
                        {routes.map((route) => (
                          <option key={route.id} value={route.id}>
                            {route.route_number} - {route.route_name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newBus.is_active}
                          onChange={(e) => setNewBus({ ...newBus, is_active: e.target.checked })}
                          className="w-5 h-5 mr-3 accent-[#e1b382]"
                        />
                        <span className="text-[#e1b382] font-bold">Active</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex gap-4 mt-6">
                    <button
                      onClick={createBus}
                      className="px-6 py-3 bg-gradient-to-r from-[#52a67d] to-[#3d8b5f] hover:from-[#3d8b5f] hover:to-[#52a67d] text-white font-bold rounded-lg transition border-2 border-[#e1b382]"
                    >
                      Create Bus
                    </button>
                    <button
                      onClick={() => setShowBusForm(false)}
                      className="px-6 py-3 bg-gradient-to-r from-[#d97070] to-[#c94d4d] hover:from-[#c94d4d] hover:to-[#d97070] text-white font-bold rounded-lg transition border-2 border-[#e1b382]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <h3 className="text-xl font-bold text-[#e1b382] mb-4">All Buses ({allBuses.length})</h3>
                {allBuses.length === 0 ? (
                  <p className="text-[#c89666] text-center py-8">No buses in the system</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {allBuses.map((bus) => (
                      <div
                        key={bus.id}
                        className={`p-5 rounded-lg border-2 ${
                          bus.is_active
                            ? 'bg-[#12343b] border-[#e1b382]'
                            : 'bg-[#2d545e] border-[#c89666] opacity-60'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="text-xl font-bold text-[#e1b382]">{bus.bus_number}</h4>
                            <p className="text-sm text-[#c89666] capitalize">{bus.bus_type}</p>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              bus.is_active
                                ? 'bg-[#52a67d] text-white'
                                : 'bg-[#d97070] text-white'
                            }`}
                          >
                            {bus.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <div className="space-y-2 text-sm text-[#e1b382]">
                          <p>
                            <span className="font-bold">Capacity:</span> {bus.capacity} seats
                          </p>
                          <p>
                            <span className="font-bold">Route:</span>{' '}
                            {bus.routes?.route_number} - {bus.routes?.route_name}
                          </p>
                        </div>
                        <button
                          onClick={() => toggleBusStatus(bus.id, bus.is_active)}
                          className={`mt-4 w-full px-4 py-2 font-bold rounded-lg transition border-2 border-[#e1b382] ${
                            bus.is_active
                              ? 'bg-gradient-to-r from-[#d97070] to-[#c94d4d] hover:from-[#c94d4d] hover:to-[#d97070] text-white'
                              : 'bg-gradient-to-r from-[#52a67d] to-[#3d8b5f] hover:from-[#3d8b5f] hover:to-[#52a67d] text-white'
                          }`}
                        >
                          {bus.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'routes' && <RouteManager language={language} />}

        {activeTab === 'incidents' && (
          <div className="bg-[#2d545e] rounded-lg shadow-md p-6 border-2 border-[#e1b382]">
            <h2 className="text-2xl font-bold text-[#e1b382] mb-6">All Incidents</h2>
            <div className="space-y-4">
              {incidents.length === 0 ? (
                <p className="text-[#c89666] text-center py-12">No open incidents</p>
              ) : (
                incidents.map((incident) => (
                  <div
                    key={incident.id}
                    className="p-6 bg-[#12343b] border-2 border-[#c89666] rounded-lg hover:border-[#e1b382] hover:shadow-md transition"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <AlertTriangle className="w-5 h-5 text-[#e89b9b] mr-2" />
                          <span className="text-lg font-bold text-[#e1b382]">
                            {t(incident.incident_type)}
                          </span>
                          <span
                            className={`ml-3 px-3 py-1 text-xs font-bold rounded-full border-2 ${
                              incident.incident_type === 'sos'
                                ? 'bg-[#d97070] text-white border-[#e89b9b]'
                                : 'bg-[#e1b382] text-[#12343b] border-[#c89666]'
                            }`}
                          >
                            {incident.incident_type === 'sos' ? 'EMERGENCY' : 'OPEN'}
                          </span>
                        </div>
                        <p className="text-[#c89666] mb-2 font-bold">
                          Bus: {incident.buses?.bus_number} | Route:{' '}
                          {incident.buses?.routes?.route_number} -{' '}
                          {incident.buses?.routes?.route_name}
                        </p>
                        {incident.description && (
                          <p className="text-[#e1b382] mt-2">{incident.description}</p>
                        )}
                        <p className="text-sm text-[#c89666] mt-2">
                          Reported: {new Date(incident.created_at).toLocaleString()}
                        </p>
                      </div>
                      <button
                        onClick={() => resolveIncident(incident.id)}
                        className="ml-4 px-4 py-2 bg-gradient-to-r from-[#52a67d] to-[#3d8b5f] hover:from-[#3d8b5f] hover:to-[#52a67d] text-white font-bold rounded-lg transition border-2 border-[#e1b382]"
                      >
                        Mark Resolved
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'qr' && <QRCodeGenerator routes={routes} language={language} />}
      </div>
    </div>
  );
}
