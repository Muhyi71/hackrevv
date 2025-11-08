import { useEffect, useState } from 'react';
import { MapPin, Signal } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface GPSTrackerProps {
  busId: string;
  occupancyLevel: 'low' | 'medium' | 'high';
  isActive: boolean;
}

export default function GPSTracker({ busId, occupancyLevel, isActive }: GPSTrackerProps) {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [speed, setSpeed] = useState<number>(0);
  const [tracking, setTracking] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isActive || !busId) {
      setTracking(false);
      return;
    }

    let watchId: number;

    const startTracking = () => {
      if ('geolocation' in navigator) {
        watchId = navigator.geolocation.watchPosition(
          (position) => {
            const { latitude, longitude, speed: gpsSpeed, heading: gpsHeading } = position.coords;

            const newLocation = { lat: latitude, lng: longitude };
            setLocation(newLocation);
            setSpeed(gpsSpeed ? gpsSpeed * 3.6 : 0);
            setTracking(true);
            setError('');

            updateBusLocation(
              busId,
              latitude,
              longitude,
              gpsSpeed ? gpsSpeed * 3.6 : 0,
              gpsHeading || 0,
              occupancyLevel
            );
          },
          (error) => {
            setError('GPS Error: ' + error.message);
            setTracking(false);
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
          }
        );
      } else {
        setError('Geolocation not supported');
      }
    };

    startTracking();

    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [busId, occupancyLevel, isActive]);

  const updateBusLocation = async (
    busId: string,
    lat: number,
    lng: number,
    speed: number,
    heading: number,
    occupancy: string
  ) => {
    const { data: existing } = await supabase
      .from('live_bus_locations')
      .select('id')
      .eq('bus_id', busId)
      .maybeSingle();

    if (existing) {
      await supabase
        .from('live_bus_locations')
        .update({
          latitude: lat,
          longitude: lng,
          speed: speed,
          heading: heading,
          occupancy_level: occupancy,
          updated_at: new Date().toISOString(),
        })
        .eq('bus_id', busId);
    } else {
      await supabase.from('live_bus_locations').insert({
        bus_id: busId,
        latitude: lat,
        longitude: lng,
        speed: speed,
        heading: heading,
        occupancy_level: occupancy,
        updated_at: new Date().toISOString(),
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center">
          <Signal className={`w-5 h-5 mr-2 ${tracking ? 'text-green-600' : 'text-gray-400'}`} />
          <span className="font-medium text-gray-900">
            GPS Status: {tracking ? '🟢 Active' : '⚪ Inactive'}
          </span>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {location && (
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center text-blue-700 mb-1">
              <MapPin className="w-4 h-4 mr-1" />
              <span className="text-sm font-medium">Location</span>
            </div>
            <p className="text-xs text-gray-600">
              {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
            </p>
          </div>

          <div className="p-4 bg-green-50 rounded-lg">
            <div className="text-green-700 mb-1">
              <span className="text-sm font-medium">Speed</span>
            </div>
            <p className="text-xl font-bold text-gray-900">{speed.toFixed(0)} km/h</p>
          </div>
        </div>
      )}

      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm text-yellow-800">
          📍 Location is being tracked automatically every few seconds. Keep the app open for
          accurate tracking.
        </p>
      </div>
    </div>
  );
}
