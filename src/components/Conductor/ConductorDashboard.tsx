import { useState, useEffect } from 'react';
import { Play, Square, AlertTriangle, MapPin, Clock, CheckCircle, Users } from 'lucide-react';
import { supabase, Route, Bus, Trip } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { getTranslation, Language } from '../../utils/translations';
import IncidentReporter from './IncidentReporter';
import GPSTracker from './GPSTracker';
import SOSButton from '../SOS/SOSButton';
import { useToast } from '../Toast';

interface ConductorDashboardProps {
  language: Language;
}

export default function ConductorDashboard({ language }: ConductorDashboardProps) {
  const { user } = useAuth();
  const [routes, setRoutes] = useState<Route[]>([]);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<string>('');
  const [selectedBus, setSelectedBus] = useState<string>('');
  const [activeTrip, setActiveTrip] = useState<Trip | null>(null);
  const [showIncidentReporter, setShowIncidentReporter] = useState(false);
  const [occupancyLevel, setOccupancyLevel] = useState<'low' | 'medium' | 'high'>('low');
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const t = (key: string) => getTranslation(language, key as any);

  useEffect(() => {
    loadRoutes();
    loadBuses();
    checkActiveTrip();
  }, [user]);

  // Reload buses when route selection changes
  useEffect(() => {
    if (selectedRoute) {
      loadBuses();
    }
  }, [selectedRoute]);

  const loadRoutes = async () => {
    const { data } = await supabase
      .from('routes')
      .select('*')
      .eq('is_active', true)
      .order('route_number');

    if (data) setRoutes(data);
  };

  const loadBuses = async () => {
    // If a route is selected, filter buses by that route
    let query = supabase
      .from('buses')
      .select(`
        *,
        routes (*)
      `)
      .eq('is_active', true);

    // Only filter by route if one is selected
    if (selectedRoute) {
      query = query.eq('route_id', selectedRoute);
    }

    const { data } = await query.order('bus_number');

    if (data) {
      console.log('Loaded buses:', data);
      setBuses(data as Bus[]);
    }
  };

  const checkActiveTrip = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('trips')
      .select('*')
      .eq('conductor_id', user.id)
      .eq('status', 'in_progress')
      .maybeSingle();

    if (data) {
      setActiveTrip(data);
      setSelectedRoute(data.route_id);
      setSelectedBus(data.bus_id);
    }
  };

  const startTrip = async () => {
    if (!user || !selectedRoute || !selectedBus) {
      toast.error('Please select both route and bus');
      return;
    }

    setLoading(true);
    try {
      // Check if bus exists and is available
      const { data: busData, error: busError } = await supabase
        .from('buses')
        .select('*, routes(*)')
        .eq('id', selectedBus)
        .eq('is_active', true)
        .single();

      if (busError || !busData) {
        toast.error('Selected bus not found or inactive');
        setLoading(false);
        return;
      }

      // Check if bus is already in use
      const { data: existingTrip } = await supabase
        .from('trips')
        .select('*')
        .eq('bus_id', selectedBus)
        .eq('status', 'in_progress')
        .maybeSingle();

      if (existingTrip) {
        toast.error('This bus is already in use by another trip');
        setLoading(false);
        return;
      }

      // Create the trip
      const { data, error } = await supabase
        .from('trips')
        .insert({
          bus_id: selectedBus,
          route_id: selectedRoute,
          conductor_id: user.id,
          status: 'in_progress',
          started_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error('Trip creation error:', error);
        toast.error('Failed to start trip: ' + error.message);
        setLoading(false);
        return;
      }

      if (data) {
        setActiveTrip(data);
        toast.success(`Trip started successfully! Bus: ${busData.bus_number}`);
      }
    } catch (error: any) {
      console.error('Unexpected error:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const endTrip = async () => {
    if (!activeTrip) return;

    setLoading(true);
    const { error } = await supabase
      .from('trips')
      .update({
        ended_at: new Date().toISOString(),
        status: 'completed',
      })
      .eq('id', activeTrip.id);

    setLoading(false);

    if (error) {
      toast.error('Failed to end trip', error.message);
      return;
    }

    setActiveTrip(null);
    setSelectedRoute('');
    setSelectedBus('');
    toast.success('Trip completed successfully!');
  };

  return (
    <div className="min-h-screen bg-[#1C1E26]">
      {/* Enhanced Header - Dark Professional Theme - Responsive */}
      <div className="bg-[#272A33] text-white p-4 sm:p-6 lg:p-8 shadow-2xl border-b-2 border-[#6C63FF]/20">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#6C63FF]/20 rounded-xl flex items-center justify-center border-2 border-[#6C63FF]">
              <Play className="w-5 h-5 sm:w-7 sm:h-7 text-[#6C63FF]" />
            </div>
            <span className="leading-tight">{t('conductor')} {t('dashboard')}</span>
          </h1>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mt-4 sm:mt-0">
            {activeTrip ? (
              <div className="flex items-center bg-[#6C63FF]/20 px-4 sm:px-5 py-2 sm:py-3 rounded-xl border-2 border-[#6C63FF] shadow-lg w-full sm:w-auto">
                <span className="w-3 h-3 bg-[#6C63FF] rounded-full mr-2 sm:mr-3 animate-pulse shadow-lg shadow-[#6C63FF]/50"></span>
                <span className="font-bold text-sm sm:text-base lg:text-lg">Trip in Progress</span>
              </div>
            ) : (
              <div className="flex items-center bg-[#3C404B] px-4 sm:px-5 py-2 sm:py-3 rounded-xl border-2 border-gray-600 w-full sm:w-auto">
                <span className="w-3 h-3 bg-gray-500 rounded-full mr-2 sm:mr-3"></span>
                <span className="font-bold text-gray-400 text-sm sm:text-base">No Active Trip</span>
              </div>
            )}
            {activeTrip && (
              <div className="flex items-center bg-[#3C404B] px-4 sm:px-5 py-2 sm:py-3 rounded-xl border-2 border-gray-600 w-full sm:w-auto">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                <span className="font-bold text-sm sm:text-base">
                  {new Date(activeTrip.started_at).toLocaleTimeString()}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-3 sm:p-4 lg:p-6">
        {!activeTrip ? (
          <div className="bg-[#272A33] rounded-2xl sm:rounded-3xl shadow-2xl p-6 sm:p-8 lg:p-10 animate-fade-in border-2 border-[#6C63FF]/20">
            <div className="text-center mb-6 sm:mb-8">
              <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-gradient-to-br from-[#6C63FF] to-[#8B85FF] rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-2xl shadow-[#6C63FF]/30 transform hover:scale-110 transition-transform">
                <Play className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-white" />
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2 sm:mb-3">
                {t('startTrip')}
              </h2>
              <p className="text-gray-400 text-base sm:text-lg font-medium px-4">Select your route and bus to begin your journey</p>
            </div>

            <div className="space-y-4 sm:space-y-6">
              <div>
                <label className="block text-sm font-bold text-white mb-2 sm:mb-3 flex items-center text-base sm:text-lg">
                  <MapPin className="w-5 h-5 sm:w-6 sm:h-6 mr-2" />
                  {t('selectRoute')}
                </label>
                <select
                  value={selectedRoute}
                  onChange={(e) => setSelectedRoute(e.target.value)}
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-[#3C404B] border-2 border-[#6C63FF]/30 text-white rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#6C63FF] focus:border-[#6C63FF] transition text-base sm:text-lg hover:bg-[#3C404B]/70 font-medium"
                >
                  <option value="" className="bg-[#272A33]">{t('selectRoute')}</option>
                  {routes.map((route) => (
                    <option key={route.id} value={route.id} className="bg-[#272A33]">
                      🚌 {route.route_number} - {route.route_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-white mb-2 sm:mb-3 flex items-center text-base sm:text-lg">
                  <MapPin className="w-5 h-5 sm:w-6 sm:h-6 mr-2" />
                  {t('selectBus')}
                </label>
                <select
                  value={selectedBus}
                  onChange={(e) => setSelectedBus(e.target.value)}
                  disabled={!selectedRoute || buses.length === 0}
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-[#3C404B] border-2 border-[#6C63FF]/30 text-white rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#6C63FF] focus:border-[#6C63FF] transition text-base sm:text-lg hover:bg-[#3C404B]/70 disabled:opacity-40 disabled:cursor-not-allowed font-medium"
                >
                  <option value="" className="bg-[#272A33]">
                    {buses.length === 0 ? 'No buses available for this route' : t('selectBus')}
                  </option>
                  {buses.map((bus) => (
                    <option key={bus.id} value={bus.id} className="bg-[#272A33]">
                      🚍 {bus.bus_number} - {t(bus.bus_type)}
                    </option>
                  ))}
                </select>
                {!selectedRoute && (
                  <p className="mt-2 text-gray-400 text-xs sm:text-sm flex items-center font-medium">
                    <span className="mr-2">ℹ️</span> Please select a route first
                  </p>
                )}
                {selectedRoute && buses.length === 0 && (
                  <p className="mt-2 text-yellow-400 text-xs sm:text-sm flex items-center font-medium">
                    <span className="mr-2">⚠️</span> No buses assigned to this route. Contact authority.
                  </p>
                )}
              </div>

              <button
                onClick={startTrip}
                disabled={!selectedRoute || !selectedBus || loading}
                className="w-full bg-gradient-to-r from-[#6C63FF] to-[#8B85FF] hover:from-[#8B85FF] hover:to-[#6C63FF] text-white font-bold py-4 sm:py-5 lg:py-6 px-6 sm:px-8 rounded-lg sm:rounded-xl transition-all transform hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none shadow-2xl shadow-[#6C63FF]/30 flex items-center justify-center text-lg sm:text-xl"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-6 w-6 sm:h-7 sm:w-7 border-b-3 border-white mr-3"></div>
                    Starting Trip...
                  </>
                ) : (
                  <>
                    <Play className="w-6 h-6 sm:w-7 sm:h-7 mr-3" />
                    {t('startTrip')}
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in">
            {/* Trip Control Card */}
            <div className="bg-gradient-to-br from-[#1E293B] to-[#0F172A] rounded-3xl shadow-2xl p-8 border-2 border-[#00D9C8]/20">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-[#00D9C8] to-[#D4FF00] bg-clip-text text-transparent flex items-center">
                    <div className="w-10 h-10 bg-gradient-to-br from-[#059669] to-[#10B981] rounded-xl flex items-center justify-center mr-3">
                      <CheckCircle className="w-6 h-6 text-white" />
                    </div>
                    {t('active')} {t('myTrips')}
                  </h2>
                  <p className="text-[#00D9C8]/80 mt-3 text-lg font-semibold">
                    🚌 {routes.find((r) => r.id === selectedRoute)?.route_number} -{' '}
                    {routes.find((r) => r.id === selectedRoute)?.route_name}
                  </p>
                </div>

                <button
                  onClick={endTrip}
                  disabled={loading}
                  className="bg-gradient-to-r from-[#EF4444] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] text-white font-bold py-4 px-8 rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-2xl flex items-center disabled:opacity-50 disabled:cursor-not-allowed border-2 border-red-400/20"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Ending...
                    </>
                  ) : (
                    <>
                      <Square className="w-5 h-5 mr-2" />
                      {t('endTrip')}
                    </>
                  )}
                </button>
              </div>

              {/* Occupancy Level Selector */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-[#00D9C8] mb-4 flex items-center text-lg">
                  <Users className="w-6 h-6 mr-2" />
                  {t('occupancy')} Level
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {(['low', 'medium', 'high'] as const).map((level) => (
                    <button
                      key={level}
                      onClick={() => {
                        setOccupancyLevel(level);
                        toast.success(`Occupancy set to ${level}`);
                      }}
                      className={`py-5 px-5 rounded-xl font-bold transition-all transform hover:scale-105 active:scale-95 shadow-lg border-2 ${
                        occupancyLevel === level
                          ? level === 'low'
                            ? 'bg-gradient-to-r from-[#059669] to-[#10B981] text-white shadow-xl shadow-[#059669]/30 scale-110 border-[#00D9C8]/30'
                            : level === 'medium'
                            ? 'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-white shadow-xl shadow-[#F59E0B]/30 scale-110 border-yellow-400/30'
                            : 'bg-gradient-to-r from-[#EF4444] to-[#F87171] text-white shadow-xl shadow-[#EF4444]/30 scale-110 border-red-400/30'
                          : 'bg-[#0F172A]/50 text-[#00D9C8]/70 hover:bg-[#0F172A]/70 border-[#00D9C8]/20'
                      }`}
                    >
                      {t(level).toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Report Incident Button */}
              <button
                onClick={() => setShowIncidentReporter(true)}
                className="w-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] hover:from-[#D97706] hover:to-[#F59E0B] text-white font-bold py-5 px-6 rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-2xl shadow-[#F59E0B]/30 flex items-center justify-center text-lg border-2 border-yellow-400/20"
              >
                <AlertTriangle className="w-6 h-6 mr-3" />
                {t('reportIncident')}
              </button>
            </div>

            {/* GPS Tracking Card */}
            <div className="bg-gradient-to-br from-[#1E293B] to-[#0F172A] rounded-3xl shadow-2xl p-8 border-2 border-[#00D9C8]/20">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-[#00D9C8] to-[#D4FF00] bg-clip-text text-transparent mb-6 flex items-center">
                <div className="w-10 h-10 bg-gradient-to-br from-[#059669] to-[#10B981] rounded-xl flex items-center justify-center mr-3">
                  <MapPin className="w-6 h-6 text-white" />
                </div>
                GPS Tracking
                <span className="ml-4 px-4 py-2 bg-[#059669]/20 backdrop-blur-sm text-[#D4FF00] text-sm font-bold rounded-xl flex items-center border border-[#059669]/30">
                  <span className="w-2 h-2 bg-[#D4FF00] rounded-full mr-2 animate-pulse shadow-lg shadow-[#D4FF00]/50"></span>
                  Active
                </span>
              </h3>
              <GPSTracker
                busId={selectedBus}
                occupancyLevel={occupancyLevel}
                isActive={!!activeTrip}
              />
            </div>
          </div>
        )}
      </div>

      {showIncidentReporter && (
        <IncidentReporter
          busId={selectedBus}
          onClose={() => setShowIncidentReporter(false)}
          language={language}
        />
      )}

      {/* SOS Emergency Button */}
      <SOSButton userId={user?.id || 'conductor-1'} userType="conductor" />
    </div>
  );
}
