import { useEffect, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X } from 'lucide-react';
import { getTranslation, Language } from '../../utils/translations';

interface QRScannerProps {
  onScan: (stopId: string) => void;
  onClose: () => void;
  language: Language;
}

export default function QRScanner({ onScan, onClose, language }: QRScannerProps) {
  const [error, setError] = useState<string>('');
  const [scanning, setScanning] = useState(false);

  const t = (key: string) => getTranslation(language, key as any);

  useEffect(() => {
    let html5QrCode: Html5Qrcode | null = null;

    const startScanner = async () => {
      try {
        html5QrCode = new Html5Qrcode('qr-reader');

        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText) => {
            try {
              const data = JSON.parse(decodedText);
              if (data.type === 'route' && data.routeId) {
                onScan(data.routeId);
              }
            } catch {
              setError('Invalid QR code');
            }
          },
          () => {}
        );

        setScanning(true);
      } catch (err) {
        setError('Camera access denied or not available');
      }
    };

    startScanner();

    return () => {
      if (html5QrCode) {
        html5QrCode
          .stop()
          .then(() => {
            html5QrCode?.clear();
          })
          .catch(() => {});
      }
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('scanQR')}</h2>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div id="qr-reader" className="w-full rounded-lg overflow-hidden"></div>

        {scanning && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800 text-center">
              📱 Point your camera at the QR code at the bus stop
            </p>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-4 w-full px-4 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition"
        >
          {t('cancel')}
        </button>
      </div>
    </div>
  );
}
