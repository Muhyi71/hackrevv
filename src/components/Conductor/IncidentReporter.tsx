import { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { getTranslation, Language } from '../../utils/translations';

interface IncidentReporterProps {
  busId: string;
  onClose: () => void;
  language: Language;
}

export default function IncidentReporter({ busId, onClose, language }: IncidentReporterProps) {
  const { user } = useAuth();
  const [incidentType, setIncidentType] = useState<'breakdown' | 'traffic' | 'diversion' | 'sos'>(
    'breakdown'
  );
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const t = (key: string) => getTranslation(language, key as any);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        const { error } = await supabase.from('incidents').insert({
          bus_id: busId,
          conductor_id: user.id,
          incident_type: incidentType,
          description: description,
          latitude: latitude,
          longitude: longitude,
          status: 'open',
        });

        if (error) {
          alert('Error reporting incident: ' + error.message);
        } else {
          alert('Incident reported successfully!');
          onClose();
        }

        setLoading(false);
      },
      (error) => {
        alert('Unable to get location: ' + error.message);
        setLoading(false);
      }
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center mb-6">
          <AlertTriangle className="w-8 h-8 text-orange-600 mr-3" />
          <h2 className="text-2xl font-bold text-gray-900">{t('reportIncident')}</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Incident Type
            </label>
            <select
              value={incidentType}
              onChange={(e) => setIncidentType(e.target.value as any)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="breakdown">{t('breakdown')}</option>
              <option value="traffic">{t('traffic')}</option>
              <option value="diversion">{t('diversion')}</option>
              <option value="sos">{t('sos')}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('description')}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="Provide details about the incident..."
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '...' : t('submit')}
            </button>
          </div>
        </form>

        {incidentType === 'sos' && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800 font-medium">
              ⚠️ Emergency services will be notified immediately
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
