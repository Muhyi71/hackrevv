import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { supabase, Route } from '../../lib/supabase';
import { getTranslation, Language } from '../../utils/translations';

interface RouteManagerProps {
  language: Language;
}

export default function RouteManager({ language }: RouteManagerProps) {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingRoute, setEditingRoute] = useState<Route | null>(null);
  const [formData, setFormData] = useState({
    route_number: '',
    route_name: '',
    start_location: '',
    end_location: '',
    color_code: '#3B82F6',
  });

  const t = (key: string) => getTranslation(language, key as any);

  useEffect(() => {
    loadRoutes();
  }, []);

  const loadRoutes = async () => {
    const { data } = await supabase.from('routes').select('*').order('route_number');

    if (data) setRoutes(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingRoute) {
      const { error } = await supabase
        .from('routes')
        .update(formData)
        .eq('id', editingRoute.id);

      if (error) {
        alert('Error updating route: ' + error.message);
        return;
      }
    } else {
      const { error } = await supabase.from('routes').insert(formData);

      if (error) {
        alert('Error creating route: ' + error.message);
        return;
      }
    }

    setShowForm(false);
    setEditingRoute(null);
    setFormData({
      route_number: '',
      route_name: '',
      start_location: '',
      end_location: '',
      color_code: '#3B82F6',
    });
    loadRoutes();
  };

  const handleEdit = (route: Route) => {
    setEditingRoute(route);
    setFormData({
      route_number: route.route_number,
      route_name: route.route_name,
      start_location: route.start_location,
      end_location: route.end_location,
      color_code: route.color_code,
    });
    setShowForm(true);
  };

  const handleDelete = async (routeId: string) => {
    if (!confirm('Are you sure you want to delete this route?')) return;

    const { error } = await supabase.from('routes').delete().eq('id', routeId);

    if (error) {
      alert('Error deleting route: ' + error.message);
      return;
    }

    loadRoutes();
  };

  const toggleActive = async (route: Route) => {
    const { error } = await supabase
      .from('routes')
      .update({ is_active: !route.is_active })
      .eq('id', route.id);

    if (error) {
      alert('Error updating route: ' + error.message);
      return;
    }

    loadRoutes();
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Route Management</h2>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingRoute(null);
            setFormData({
              route_number: '',
              route_name: '',
              start_location: '',
              end_location: '',
              color_code: '#3B82F6',
            });
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Route
        </button>
      </div>

      {showForm && (
        <div className="mb-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingRoute ? 'Edit Route' : 'New Route'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Route Number
                </label>
                <input
                  type="text"
                  value={formData.route_number}
                  onChange={(e) => setFormData({ ...formData, route_number: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Route Name
                </label>
                <input
                  type="text"
                  value={formData.route_name}
                  onChange={(e) => setFormData({ ...formData, route_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Location
                </label>
                <input
                  type="text"
                  value={formData.start_location}
                  onChange={(e) => setFormData({ ...formData, start_location: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Location
                </label>
                <input
                  type="text"
                  value={formData.end_location}
                  onChange={(e) => setFormData({ ...formData, end_location: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Color Code
                </label>
                <input
                  type="color"
                  value={formData.color_code}
                  onChange={(e) => setFormData({ ...formData, color_code: e.target.value })}
                  className="w-full h-10 border border-gray-300 rounded-lg"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
              >
                {editingRoute ? 'Update' : 'Create'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingRoute(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Route</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Name</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Start - End</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            {routes.map((route) => (
              <tr key={route.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4">
                  <div className="flex items-center">
                    <div
                      className="w-4 h-4 rounded mr-2"
                      style={{ backgroundColor: route.color_code }}
                    ></div>
                    <span className="font-semibold">{route.route_number}</span>
                  </div>
                </td>
                <td className="py-3 px-4">{route.route_name}</td>
                <td className="py-3 px-4 text-sm text-gray-600">
                  {route.start_location} → {route.end_location}
                </td>
                <td className="py-3 px-4">
                  <button
                    onClick={() => toggleActive(route)}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      route.is_active
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {route.is_active ? t('active') : t('inactive')}
                  </button>
                </td>
                <td className="py-3 px-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(route)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded transition"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(route.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
