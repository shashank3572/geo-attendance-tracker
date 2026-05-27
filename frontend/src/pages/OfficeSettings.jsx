import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const OfficeSettings = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [settings, setSettings] = useState({ latitude: '', longitude: '', radius_meters: '', late_threshold_minutes: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => { loadSettings(); }, []);

  const loadSettings = async () => {
    try {
      const res = await api.get('/settings/office');
      setSettings({
        latitude: res.data.latitude,
        longitude: res.data.longitude,
        radius_meters: res.data.radius_meters,
        late_threshold_minutes: res.data.late_threshold_minutes,
      });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load settings' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setSettings({ ...settings, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await api.put('/settings/office', {
        latitude: parseFloat(settings.latitude),
        longitude: parseFloat(settings.longitude),
        radius_meters: parseInt(settings.radius_meters),
        late_threshold_minutes: parseInt(settings.late_threshold_minutes),
      });
      setMessage({ type: 'success', text: '✅ Office settings updated successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: '❌ ' + (err.response?.data?.error || 'Failed to update settings') });
    } finally {
      setSaving(false);
    }
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) { alert('Geolocation not supported'); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setSettings(s => ({ ...s, latitude: pos.coords.latitude, longitude: pos.coords.longitude }));
        setMessage({ type: 'info', text: '📍 Location loaded! Click Save to apply.' });
        setTimeout(() => setMessage(null), 3000);
      },
      () => alert('Unable to get location. Enter coordinates manually.')
    );
  };

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm px-4 py-3 flex justify-between items-center">
        <span className="font-bold text-gray-800 flex items-center gap-2"><span>📍</span>GeoSync Admin</span>
        <div className="flex items-center gap-3 text-sm">
          <Link to="/admin/dashboard" className="text-blue-600 hover:underline">Dashboard</Link>
          <Link to="/admin/reports" className="text-blue-600 hover:underline">Reports</Link>
          <button onClick={() => { logout(); navigate('/login'); }} className="text-red-500">Logout</button>
        </div>
      </nav>
      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <div className="bg-purple-600 rounded-xl p-6 text-white mb-6">
          <h1 className="text-2xl font-bold">Office Settings</h1>
          <p className="text-purple-200 text-sm">Configure geofence and check-in rules</p>
        </div>
        {message && <div className={`mb-4 p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : message.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>{message.text}</div>}
        <div className="bg-white rounded-xl shadow p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {[
              { name: 'latitude', label: '🌐 Office Latitude', placeholder: 'e.g. 12.9716', step: '0.000001' },
              { name: 'longitude', label: '🌍 Office Longitude', placeholder: 'e.g. 77.5946', step: '0.000001' },
              { name: 'radius_meters', label: '📏 Geofence Radius (meters)', placeholder: 'e.g. 100' },
              { name: 'late_threshold_minutes', label: '⏰ Late Threshold (minutes)', placeholder: 'e.g. 15' },
            ].map(f => (
              <div key={f.name}>
                <label className="block text-gray-700 font-medium mb-1 text-sm">{f.label}</label>
                <input type="number" name={f.name} value={settings[f.name]} onChange={handleChange}
                  step={f.step || '1'} required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                  placeholder={f.placeholder} />
              </div>
            ))}
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={useCurrentLocation} className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 text-sm font-medium">📍 Use My Location</button>
              <button type="submit" disabled={saving} className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 text-sm font-medium">{saving ? 'Saving...' : '💾 Save Settings'}</button>
            </div>
          </form>
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200 text-sm text-blue-800">
            <strong>Tip:</strong> For demo, set radius to 500m+ so check-ins work from anywhere nearby.
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfficeSettings;
