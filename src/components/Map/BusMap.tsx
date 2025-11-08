import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LiveBusLocation, Stop } from '../../lib/supabase';
import { getBusTypeColor } from '../../utils/etaCalculator';
import { touristLandmarks, getCategoryIcon, getCategoryColor, TouristLandmark } from '../../data/touristLandmarks';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface BusMapProps {
  buses: LiveBusLocation[];
  stops?: Stop[];
  center?: [number, number];
  zoom?: number;
  selectedBusId?: string;
  showTouristMode?: boolean;
  userLocation?: [number, number] | null;
}

function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);

  return null;
}

export default function BusMap({
  buses,
  stops = [],
  center = [17.385, 78.4867],
  zoom = 13,
  selectedBusId,
  showTouristMode = false,
  userLocation = null
}: BusMapProps) {
  const createBusIcon = (busType: string, isSelected: boolean) => {
    const color = getBusTypeColor(busType);
    const size = isSelected ? 40 : 30;

    return L.divIcon({
      className: 'custom-bus-marker',
      html: `
        <div style="
          background-color: ${color};
          width: ${size}px;
          height: ${size}px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          ${isSelected ? 'animation: pulse 2s infinite;' : ''}
        ">
          <svg xmlns="http://www.w3.org/2000/svg" width="${size * 0.6}" height="${size * 0.6}" viewBox="0 0 24 24" fill="white">
            <path d="M6 19V21H8V19H16V21H18V19H19C19.5304 19 20.0391 18.7893 20.4142 18.4142C20.7893 18.0391 21 17.5304 21 17V8C21 7.46957 20.7893 6.96086 20.4142 6.58579C20.0391 6.21071 19.5304 6 19 6H5C4.46957 6 3.96086 6.21071 3.58579 6.58579C3.21071 6.96086 3 7.46957 3 8V17C3 17.5304 3.21071 18.0391 3.58579 18.4142C3.96086 18.7893 4.46957 19 5 19H6ZM5 8H19V12H5V8ZM6 15C6.26522 15 6.51957 15.1054 6.70711 15.2929C6.89464 15.4804 7 15.7348 7 16C7 16.2652 6.89464 16.5196 6.70711 16.7071C6.51957 16.8946 6.26522 17 6 17C5.73478 17 5.48043 16.8946 5.29289 16.7071C5.10536 16.5196 5 16.2652 5 16C5 15.7348 5.10536 15.4804 5.29289 15.2929C5.48043 15.1054 5.73478 15 6 15ZM18 15C18.2652 15 18.5196 15.1054 18.7071 15.2929C18.8946 15.4804 19 15.7348 19 16C19 16.2652 18.8946 16.5196 18.7071 16.7071C18.5196 16.8946 18.2652 17 18 17C17.7348 17 17.4804 16.8946 17.2929 16.7071C17.1054 16.5196 17 16.2652 17 16C17 15.7348 17.1054 15.4804 17.2929 15.2929C17.4804 15.1054 17.7348 15 18 15Z"/>
          </svg>
        </div>
        <style>
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
          }
        </style>
      `,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });
  };

  const stopIcon = L.divIcon({
    className: 'custom-stop-marker',
    html: `
      <div style="
        background-color: #3b82f6;
        width: 20px;
        height: 20px;
        border-radius: 4px;
        border: 2px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      "></div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });

  const createTouristIcon = (landmark: TouristLandmark) => {
    const icon = getCategoryIcon(landmark.category);
    const color = getCategoryColor(landmark.category);
    
    return L.divIcon({
      className: 'custom-tourist-marker',
      html: `
        <div style="
          background: linear-gradient(135deg, ${color} 0%, ${color}dd 100%);
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          animation: landmarkPulse 3s ease-in-out infinite;
        ">
          ${icon}
        </div>
        <style>
          @keyframes landmarkPulse {
            0%, 100% { transform: scale(1); box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
            50% { transform: scale(1.05); box-shadow: 0 6px 16px rgba(0,0,0,0.4); }
          }
        </style>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });
  };

  const userLocationIcon = L.divIcon({
    className: 'custom-user-marker',
    html: `
      <div style="
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: #3b82f6;
        border: 3px solid white;
        box-shadow: 0 0 0 8px rgba(59, 130, 246, 0.2),
                    0 2px 8px rgba(0,0,0,0.3);
        animation: userPulse 2s ease-in-out infinite;
      "></div>
      <style>
        @keyframes userPulse {
          0%, 100% { box-shadow: 0 0 0 8px rgba(59, 130, 246, 0.2), 0 2px 8px rgba(0,0,0,0.3); }
          50% { box-shadow: 0 0 0 12px rgba(59, 130, 246, 0.1), 0 2px 8px rgba(0,0,0,0.3); }
        }
      </style>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height: '100%', width: '100%' }}
      className="rounded-lg"
    >
      <MapController center={center} zoom={zoom} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {buses.map((bus) => (
        <Marker
          key={bus.bus_id}
          position={[bus.latitude, bus.longitude]}
          icon={createBusIcon(bus.buses?.bus_type || 'standard', bus.bus_id === selectedBusId)}
        >
          <Popup>
            <div className="text-sm">
              <p className="font-semibold">{bus.buses?.bus_number}</p>
              <p className="text-gray-600">
                {bus.buses?.routes?.route_number} - {bus.buses?.routes?.route_name}
              </p>
              <p className="text-xs mt-1">
                Speed: {bus.speed.toFixed(0)} km/h
              </p>
              <p className="text-xs">
                Occupancy:{' '}
                <span
                  className={`font-semibold ${
                    bus.occupancy_level === 'high'
                      ? 'text-red-600'
                      : bus.occupancy_level === 'medium'
                      ? 'text-yellow-600'
                      : 'text-green-600'
                  }`}
                >
                  {bus.occupancy_level}
                </span>
              </p>
            </div>
          </Popup>
        </Marker>
      ))}

      {stops.map((stop) => (
        <Marker
          key={stop.id}
          position={[stop.latitude, stop.longitude]}
          icon={stopIcon}
        >
          <Popup>
            <div className="text-sm">
              <p className="font-semibold">{stop.stop_name}</p>
              {stop.landmarks && (
                <p className="text-xs text-gray-600 mt-1">{stop.landmarks}</p>
              )}
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Tourist Landmarks */}
      {showTouristMode && touristLandmarks.map((landmark) => (
        <Marker
          key={landmark.id}
          position={[landmark.latitude, landmark.longitude]}
          icon={createTouristIcon(landmark)}
        >
          <Popup maxWidth={300}>
            <div className="text-sm">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{getCategoryIcon(landmark.category)}</span>
                <p className="font-bold text-base">{landmark.name}</p>
              </div>
              <p className="text-gray-700 mb-2">{landmark.description}</p>
              
              <div className="space-y-1 text-xs">
                {landmark.timings && (
                  <div className="flex items-center gap-1">
                    <span className="font-semibold">⏰ Timings:</span>
                    <span>{landmark.timings}</span>
                  </div>
                )}
                {landmark.entryFee && (
                  <div className="flex items-center gap-1">
                    <span className="font-semibold">💰 Entry Fee:</span>
                    <span>{landmark.entryFee}</span>
                  </div>
                )}
                {landmark.rating && (
                  <div className="flex items-center gap-1">
                    <span className="font-semibold">⭐ Rating:</span>
                    <span>{landmark.rating}/5.0</span>
                  </div>
                )}
                {landmark.nearbyRoute && (
                  <div className="flex items-center gap-1">
                    <span className="font-semibold">🚌 Nearby Route:</span>
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-medium">
                      {landmark.nearbyRoute}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-2 pt-2 border-t border-gray-200">
                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium capitalize`}
                      style={{ backgroundColor: `${getCategoryColor(landmark.category)}20`, 
                               color: getCategoryColor(landmark.category) }}>
                  {landmark.category}
                </span>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* User Location */}
      {userLocation && (
        <Marker
          position={userLocation}
          icon={userLocationIcon}
        >
          <Popup>
            <div className="text-sm">
              <p className="font-semibold flex items-center gap-1">
                <span>📍</span> Your Location
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Live tracking enabled
              </p>
            </div>
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
