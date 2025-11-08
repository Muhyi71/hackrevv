import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download } from 'lucide-react';
import { Route } from '../../lib/supabase';
import { Language } from '../../utils/translations';

interface QRCodeGeneratorProps {
  routes: Route[];
  language: Language;
}

export default function QRCodeGenerator({ routes }: QRCodeGeneratorProps) {
  const [selectedRoute, setSelectedRoute] = useState<string>('');

  const downloadQRCode = (routeNumber: string) => {
    const svg = document.getElementById(`qr-${routeNumber}`) as unknown as SVGElement;
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    canvas.width = 256;
    canvas.height = 256;

    img.onload = () => {
      ctx?.drawImage(img, 0, 0);
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `route-${routeNumber}-qr.png`;
      link.href = url;
      link.click();
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  const selectedRouteData = routes.find((r) => r.id === selectedRoute);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">QR Code Generator for Bus Stops</h2>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Route to Generate QR Code
        </label>
        <select
          value={selectedRoute}
          onChange={(e) => setSelectedRoute(e.target.value)}
          className="w-full max-w-md px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select a route</option>
          {routes.map((route) => (
            <option key={route.id} value={route.id}>
              {route.route_number} - {route.route_name}
            </option>
          ))}
        </select>
      </div>

      {selectedRouteData && (
        <div className="mt-8">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-8 text-center">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Route {selectedRouteData.route_number} QR Code
            </h3>

            <div className="bg-white p-6 rounded-lg inline-block shadow-lg">
              <QRCodeSVG
                id={`qr-${selectedRouteData.route_number}`}
                value={JSON.stringify({
                  type: 'route',
                  routeId: selectedRouteData.id,
                  routeNumber: selectedRouteData.route_number,
                  routeName: selectedRouteData.route_name,
                })}
                size={256}
                level="H"
                includeMargin={true}
              />

              <div className="mt-4 text-sm text-gray-600">
                <p className="font-semibold text-gray-900">
                  {selectedRouteData.route_number} - {selectedRouteData.route_name}
                </p>
                <p className="text-xs mt-1">
                  {selectedRouteData.start_location} → {selectedRouteData.end_location}
                </p>
              </div>
            </div>

            <button
              onClick={() => downloadQRCode(selectedRouteData.route_number)}
              className="mt-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition inline-flex items-center"
            >
              <Download className="w-5 h-5 mr-2" />
              Download QR Code
            </button>
          </div>

          <div className="mt-8 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-semibold text-yellow-900 mb-2">📌 How to Use:</h4>
            <ol className="list-decimal list-inside space-y-2 text-sm text-yellow-800">
              <li>Print this QR code and display it at bus stops along this route</li>
              <li>Commuters can scan the QR code with their phone camera or the app</li>
              <li>They will instantly see live bus locations and ETAs for this route</li>
              <li>No app installation required - works directly from the camera app</li>
            </ol>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="font-semibold text-green-900 mb-2">✅ Benefits:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-green-800">
                <li>Instant access for commuters</li>
                <li>Reduces waiting time anxiety</li>
                <li>Better crowd management</li>
                <li>Accessible to all smartphone users</li>
              </ul>
            </div>

            <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">💡 Best Practices:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-blue-800">
                <li>Place QR codes at eye level</li>
                <li>Protect from weather with lamination</li>
                <li>Include route number in plain text</li>
                <li>Regular maintenance and updates</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {!selectedRoute && (
        <div className="text-center py-12 text-gray-500">
          Select a route to generate its QR code
        </div>
      )}
    </div>
  );
}
