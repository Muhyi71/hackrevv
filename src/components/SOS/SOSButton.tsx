import { useState } from 'react';
import { AlertTriangle, X, Phone, MapPin } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface SOSButtonProps {
  userId: string;
  userType: 'commuter' | 'conductor';
}

export default function SOSButton({ userId, userType }: SOSButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const triggerSOS = async () => {
    setSending(true);
    try {
      // Get current location
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 5000,
        });
      });

      const { latitude, longitude } = position.coords;

      // Insert SOS alert into database
      const { error } = await supabase.from('sos_alerts').insert({
        user_id: userId,
        user_type: userType,
        latitude,
        longitude,
        status: 'active',
        description: 'Emergency SOS triggered',
      });

      if (error) throw error;

      // Send notification to authorities (in real app, this would trigger SMS/call)
      await notifyAuthorities(latitude, longitude);

      setSent(true);
      setTimeout(() => {
        setShowConfirm(false);
        setSent(false);
      }, 3000);
    } catch (error) {
      console.error('SOS Error:', error);
      alert('Failed to send SOS. Please call emergency services directly.');
    } finally {
      setSending(false);
    }
  };

  const notifyAuthorities = async (lat: number, lng: number) => {
    // In production, this would:
    // 1. Send SMS to registered emergency contacts
    // 2. Notify nearby police stations
    // 3. Alert bus authority control room
    console.log(`SOS Alert sent from: ${lat}, ${lng}`);
    console.log('Authorities notified');
  };

  if (sent) {
    return (
      <div className="fixed bottom-6 right-6 z-50 animate-bounce-in">
        <div className="bg-green-500 text-white px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3">
          <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
          <span className="font-semibold">SOS Sent! Help is on the way</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowConfirm(true)}
        className="fixed bottom-6 right-6 z-50 group"
        aria-label="Emergency SOS"
      >
        <div className="relative">
          {/* Pulsing ring animation */}
          <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-75"></div>
          
          {/* Main button */}
          <div className="relative bg-gradient-to-br from-red-500 to-red-700 text-white w-16 h-16 rounded-full flex items-center justify-center shadow-2xl hover:shadow-red-500/50 transition-all duration-300 hover:scale-110 border-4 border-white">
            <AlertTriangle className="w-8 h-8 animate-pulse" />
          </div>

          {/* Label */}
          <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black/80 text-white px-3 py-1 rounded-lg text-sm font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Emergency SOS
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-black/80"></div>
          </div>
        </div>
      </button>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 animate-scale-in">
            <div className="bg-gradient-to-br from-red-500 to-red-700 text-white p-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-8 h-8" />
                  <h2 className="text-2xl font-bold">Emergency SOS</h2>
                </div>
                <button
                  onClick={() => setShowConfirm(false)}
                  className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                  disabled={sending}
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                <p className="text-red-800 font-semibold mb-2">
                  ⚠️ This will send an emergency alert to:
                </p>
                <ul className="text-sm text-red-700 space-y-1 ml-4">
                  <li className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Emergency services (100)
                  </li>
                  <li className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Nearby police stations
                  </li>
                  <li className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Bus authority control room
                  </li>
                </ul>
              </div>

              <p className="text-gray-600 text-sm">
                Your current location will be shared with authorities. Help will be dispatched immediately.
              </p>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-amber-800 text-xs font-medium">
                  ⚡ False alarms may result in penalties. Only use in genuine emergencies.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-all"
                  disabled={sending}
                >
                  Cancel
                </button>
                <button
                  onClick={triggerSOS}
                  disabled={sending}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-red-500 to-red-700 text-white rounded-xl hover:from-red-600 hover:to-red-800 font-bold transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {sending ? (
                    <>
                      <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-5 h-5" />
                      Send SOS Alert
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
