import { useState, useEffect } from 'react';
import { MapPin, Navigation, Clock, Users, QrCode, Search } from 'lucide-react';
import { supabase, LiveBusLocation, Route, RouteStop } from '../../lib/supabase';
import { calculateETA, getOccupancyColor } from '../../utils/etaCalculator';
import { getTranslation, Language } from '../../utils/translations';
import BusMap from '../Map/BusMap';
import QRScanner from '../QR/QRScanner';
import SOSButton from '../SOS/SOSButton';
import { BusCardSkeleton, StopCardSkeleton } from '../LoadingStates';
import { useToast } from '../Toast';

interface CommuterDashboardProps {
  language: Language;
  userId?: string;
}

export default function CommuterDashboard({ language, userId = 'commuter-1' }: CommuterDashboardProps) {
  const [buses, setBuses] = useState<LiveBusLocation[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<string>('');
  const [routeStops, setRouteStops] = useState<RouteStop[]>([]);
  const [selectedStop, setSelectedStop] = useState<string>('');
  const [touristMode, setTouristMode] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [selectedBusId, setSelectedBusId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const toast = useToast();

  const t = (key: string) => getTranslation(language, key as any);

  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      await Promise.all([loadRoutes(), loadBuses()]);
      setLoading(false);
    };

    initializeData();

    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        (error) => {
          console.log('Location access denied:', error);
        }
      );

      // Watch position for live tracking
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        (error) => {
          console.log('Location tracking error:', error);
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );

      return () => {
        navigator.geolocation.clearWatch(watchId);
      };
    }

    const channel = supabase
      .channel('live_locations')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'live_bus_locations',
        },
        () => {
          loadBuses();
          toast.info('Live bus locations updated');
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (selectedRoute) {
      loadRouteStops(selectedRoute);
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

    if (data) {
      const filteredBuses = selectedRoute
        ? data.filter((b) => b.buses?.routes?.id === selectedRoute)
        : data;
      setBuses(filteredBuses as LiveBusLocation[]);
    }
  };

  const loadRouteStops = async (routeId: string) => {
    const { data } = await supabase
      .from('route_stops')
      .select(`
        *,
        stops (
          id,
          stop_name,
          latitude,
          longitude,
          landmarks
        )
      `)
      .eq('route_id', routeId)
      .order('stop_sequence');

    if (data) setRouteStops(data as RouteStop[]);
  };

  useEffect(() => {
    loadBuses();
  }, [selectedRoute]);

  const getETAForStop = (stopId: string) => {
    const stop = routeStops.find((rs) => rs.stop_id === stopId);
    if (!stop?.stops) return null;

    const routeBuses = buses.filter((b) => b.buses?.routes?.id === selectedRoute);
    if (routeBuses.length === 0) return null;

    const etas = routeBuses.map((bus) =>
      calculateETA(bus, stop.stops!.latitude, stop.stops!.longitude)
    );

    return Math.min(...etas);
  };

  const handleQRScan = (stopId: string) => {
    setSelectedStop(stopId);
    setShowScanner(false);

    const stop = routeStops.find((rs) => rs.stop_id === stopId);
    if (stop?.stops) {
      toast.success(`Selected: ${stop.stops.stop_name}`);
      const routeBuses = buses.filter((b) => b.buses?.routes?.id === selectedRoute);
      if (routeBuses.length > 0) {
        const closestBus = routeBuses.reduce((closest, current) => {
          const closestDist = calculateETA(closest, stop.stops!.latitude, stop.stops!.longitude);
          const currentDist = calculateETA(current, stop.stops!.latitude, stop.stops!.longitude);
          return currentDist < closestDist ? current : closest;
        });
        setSelectedBusId(closestBus.bus_id);
      }
    } else {
      toast.error('Stop not found');
    }
  };

  const filteredRoutes = routes.filter(route =>
    route.route_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.route_number.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const mapCenter: [number, number] = selectedStop
    ? (() => {
        const stop = routeStops.find((rs) => rs.stop_id === selectedStop)?.stops;
        return stop ? [stop.latitude, stop.longitude] : [17.385, 78.4867];
      })()
    : buses.length > 0
    ? [buses[0].latitude, buses[0].longitude]
    : [17.385, 78.4867];

  return (
    <div className="h-screen flex flex-col lg:flex-row bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="lg:w-2/5 bg-white shadow-2xl overflow-y-auto">
        {/* Header Section with Gradient */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 shadow-lg">
          <h1 className="text-3xl font-bold text-white mb-4 flex items-center">
            <Navigation className="w-8 h-8 mr-3 animate-pulse" />
            {t('trackBus')}
          </h1>

          <div className="space-y-4">
            {/* Search and Filter */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              <input
                type="text"
                placeholder={`${t('search')} routes...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-white focus:border-transparent text-gray-900 placeholder-gray-500 shadow-sm transition"
              />
            </div>

            {/* Route Selection */}
            <div>
              <label className="block text-sm font-medium text-white mb-2 flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                {t('selectRoute')}
              </label>
              <select
                value={selectedRoute}
                onChange={(e) => {
                  setSelectedRoute(e.target.value);
                  setSelectedStop('');
                  setSelectedBusId('');
                  if (e.target.value) {
                    toast.success('Route selected');
                  }
                }}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-white focus:border-transparent text-gray-900 shadow-sm transition font-medium"
              >
                <option value="">{t('selectRoute')}</option>
                {filteredRoutes.map((route) => (
                  <option key={route.id} value={route.id}>
                    🚌 {route.route_number} - {route.route_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  setTouristMode(!touristMode);
                  toast.info(touristMode ? 'Tourist mode disabled' : 'Tourist mode enabled');
                }}
                className={`px-4 py-3 rounded-xl font-medium transition-all transform hover:scale-105 active:scale-95 shadow-md ${
                  touristMode
                    ? 'bg-white text-blue-700 shadow-lg'
                    : 'bg-blue-500 text-white hover:bg-blue-400'
                }`}
              >
                <MapPin className="inline w-5 h-5 mr-1" />
                {t('touristMode')}
              </button>

              <button
                onClick={() => setShowScanner(true)}
                className="px-4 py-3 bg-white text-blue-700 rounded-xl font-medium hover:bg-gray-50 transition-all transform hover:scale-105 active:scale-95 shadow-md"
              >
                <QrCode className="inline w-5 h-5 mr-1" />
                {t('scanQR')}
              </button>
            </div>
          </div>
        </div>

        {/* Stops Section */}
        {selectedRoute && (
          <div className="p-6 animate-fade-in">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Navigation className="w-6 h-6 mr-2 text-blue-600" />
              {t('stops')}
              <span className="ml-2 px-3 py-1 bg-blue-100 text-blue-700 text-sm font-semibold rounded-full">
                {routeStops.length}
              </span>
            </h2>

            {loading ? (
              <div className="space-y-3">
                <StopCardSkeleton />
                <StopCardSkeleton />
                <StopCardSkeleton />
              </div>
            ) : routeStops.length === 0 ? (
              <div className="text-center py-12">
                <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 font-medium">No stops available</p>
              </div>
            ) : (
              <div className="space-y-3">
                {routeStops.map((rs) => {
                  const eta = getETAForStop(rs.stop_id);
                  return (
                    <button
                      key={rs.id}
                      onClick={() => {
                        setSelectedStop(rs.stop_id);
                        toast.success(`Selected: ${rs.stops?.stop_name}`);
                        if (eta) {
                          const stop = rs.stops;
                          if (stop) {
                            const routeBuses = buses.filter(
                              (b) => b.buses?.routes?.id === selectedRoute
                            );
                            if (routeBuses.length > 0) {
                              const closestBus = routeBuses.reduce((closest, current) => {
                                const closestDist = calculateETA(
                                  closest,
                                  stop.latitude,
                                  stop.longitude
                                );
                                const currentDist = calculateETA(
                                  current,
                                  stop.latitude,
                                  stop.longitude
                                );
                                return currentDist < closestDist ? current : closest;
                              });
                              setSelectedBusId(closestBus.bus_id);
                            }
                          }
                        }
                      }}
                      className={`w-full text-left p-5 rounded-xl border-2 transition-all transform hover:scale-102 active:scale-98 ${
                        selectedStop === rs.stop_id
                          ? 'border-blue-500 bg-gradient-to-r from-blue-50 to-blue-100 shadow-lg'
                          : 'border-gray-200 hover:border-blue-300 bg-white hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center">
                            <span className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-bold text-sm mr-3">
                              {rs.stop_sequence}
                            </span>
                            <p className="font-bold text-gray-900 text-lg">
                              {rs.stops?.stop_name}
                            </p>
                          </div>
                          {touristMode && rs.stops?.landmarks && (
                            <div className="mt-2 ml-11 p-2 bg-amber-50 border border-amber-200 rounded-lg">
                              <p className="text-sm text-amber-800 flex items-center">
                                <MapPin className="w-4 h-4 mr-1" /> {rs.stops.landmarks}
                              </p>
                            </div>
                          )}
                        </div>

                        {eta && (
                          <div className="ml-4 text-right">
                            <div className="flex items-center justify-end">
                              <Clock className="w-5 h-5 mr-1 text-blue-600 animate-pulse-slow" />
                              <span className="text-2xl font-bold text-blue-600">{eta}</span>
                              <span className="text-sm text-blue-600 ml-1">{t('minutes')}</span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1 font-medium uppercase tracking-wide">{t('eta')}</p>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Live Buses Section */}
        {buses.length > 0 && (
          <div className="p-6 border-t border-gray-200 bg-gray-50 animate-fade-in">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Navigation className="w-6 h-6 mr-2 text-green-600" />
              {t('liveBuses')}
              <span className="ml-2 px-3 py-1 bg-green-100 text-green-700 text-sm font-semibold rounded-full flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                {buses.length} Live
              </span>
            </h2>

            {loading ? (
              <div className="space-y-3">
                <BusCardSkeleton />
                <BusCardSkeleton />
                <BusCardSkeleton />
              </div>
            ) : (
              <div className="space-y-3">
                {buses.map((bus) => (
                  <div
                    key={bus.bus_id}
                    className={`p-5 bg-white rounded-xl border-2 transition-all transform hover:scale-102 cursor-pointer ${
                      selectedBusId === bus.bus_id
                        ? 'border-green-500 shadow-lg'
                        : 'border-gray-200 hover:border-green-300 hover:shadow-md'
                    }`}
                    onClick={() => {
                      setSelectedBusId(bus.bus_id);
                      toast.success(`Tracking: ${bus.buses?.bus_number}`);
                    }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-xl font-bold text-gray-900 flex items-center">
                          🚌 {bus.buses?.bus_number}
                        </p>
                        <p className="text-sm text-gray-600 font-medium mt-1">
                          {bus.buses?.routes?.route_number} - {bus.buses?.routes?.route_name}
                        </p>
                      </div>

                      <div
                        className="px-4 py-2 rounded-full text-sm font-bold text-white shadow-md flex items-center"
                        style={{ backgroundColor: getOccupancyColor(bus.occupancy_level) }}
                      >
                        <Users className="w-4 h-4 mr-1" />
                        {t(bus.occupancy_level)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        <span
                          className="w-3 h-3 rounded-full mr-2 shadow-sm"
                          style={{
                            backgroundColor:
                              bus.buses?.bus_type === 'ev'
                                ? '#10b981'
                                : bus.buses?.bus_type === 'pass_holder'
                                ? '#3b82f6'
                                : '#6b7280',
                          }}
                        ></span>
                        <span className="text-gray-700 font-medium">{t(bus.buses?.bus_type || 'standard')}</span>
                      </div>

                      <div className="flex items-center text-gray-600">
                        <Clock className="w-4 h-4 mr-1" />
                        <span className="font-medium">{new Date(bus.updated_at).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex-1 relative">
        <BusMap
          buses={buses}
          stops={touristMode ? routeStops.map((rs) => rs.stops!).filter(Boolean) : []}
          center={mapCenter}
          zoom={13}
          selectedBusId={selectedBusId}
          showTouristMode={touristMode}
          userLocation={userLocation}
        />
      </div>

      {showScanner && (
        <QRScanner
          onScan={handleQRScan}
          onClose={() => setShowScanner(false)}
          language={language}
        />
      )}

      {/* SOS Emergency Button */}
      <SOSButton userId={userId} userType="commuter" />
    </div>
  );
}
