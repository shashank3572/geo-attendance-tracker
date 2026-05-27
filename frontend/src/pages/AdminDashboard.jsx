import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const AdminDashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => { loadAttendance(); }, []);

  const loadAttendance = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/attendance/today');
      setAttendance(res.data);
      setError(null);
    } catch (err) {
      setError('Failed to load attendance data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status, isLate) => {
    const badges = {
      'present': isLate
        ? <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">⏰ Late</span>
        : <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">✅ Present</span>,
      'missing-punch': <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">⚠️ Missing Punch</span>,
      'absent': <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">❌ Absent</span>,
    };
    return badges[status] || <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">{status}</span>;
  };

  const stats = {
    total: attendance.length,
    present: attendance.filter(a => a.status === 'present' && a.checkOut).length,
    checkedIn: attendance.filter(a => a.status === 'present' && !a.checkOut).length,
    late: attendance.filter(a => a.isLate).length,
    missing: attendance.filter(a => a.status === 'missing-punch').length,
    absent: attendance.filter(a => a.status === 'absent').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm px-4 py-3 flex justify-between items-center">
        <span className="font-bold text-gray-800 flex items-center gap-2"><span>📍</span>GeoSync Admin</span>
        <div className="flex items-center gap-3 text-sm">
          <Link to="/admin/settings" className="text-blue-600 hover:underline">⚙️ Settings</Link>
          <Link to="/admin/reports" className="text-blue-600 hover:underline">📊 Reports</Link>
          <button onClick={() => { logout(); navigate('/login'); }} className="text-red-500">Logout</button>
        </div>
      </nav>

      <div className="p-4 md:p-6 max-w-7xl mx-auto">
        <div className="bg-blue-600 rounded-xl p-6 text-white mb-6">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-blue-100 text-sm">Today's attendance — {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {[
            { label: 'Total', value: stats.total, color: 'border-blue-500', textColor: 'text-blue-700', icon: '👥' },
            { label: 'Checked Out', value: stats.present, color: 'border-green-500', textColor: 'text-green-700', icon: '✅' },
            { label: 'Checked In', value: stats.checkedIn, color: 'border-teal-500', textColor: 'text-teal-700', icon: '📍' },
            { label: 'Late', value: stats.late, color: 'border-yellow-500', textColor: 'text-yellow-700', icon: '⏰' },
            { label: 'Absent', value: stats.absent + stats.missing, color: 'border-red-500', textColor: 'text-red-700', icon: '❌' },
          ].map(s => (
            <div key={s.label} className={`bg-white rounded-lg shadow p-4 border-l-4 ${s.color}`}>
              <p className="text-gray-500 text-xs">{s.label}</p>
              <div className="flex items-center justify-between mt-1">
                <p className={`text-2xl font-bold ${s.textColor}`}>{s.value}</p>
                <span className="text-xl">{s.icon}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end mb-4">
          <button onClick={loadAttendance} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm flex items-center gap-2">
            🔄 Refresh
          </button>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl shadow p-12 text-center text-gray-400">Loading...</div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">{error}</div>
        ) : (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {['Employee', 'Shift Start', 'Check In', 'Check Out', 'Hours', 'Status'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {attendance.length === 0 ? (
                    <tr><td colSpan="6" className="px-4 py-8 text-center text-gray-500">No employees found</td></tr>
                  ) : (
                    attendance.map((emp) => (
                      <tr key={emp.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div className="font-medium text-gray-900 text-sm">{emp.name}</div>
                          <div className="text-xs text-gray-500">{emp.email}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{emp.shiftStart || '09:00'}</td>
                        <td className="px-4 py-3 text-sm">{emp.checkIn || '—'}</td>
                        <td className="px-4 py-3 text-sm">{emp.checkOut || '—'}</td>
                        <td className="px-4 py-3 text-sm font-medium">{emp.workingHours ? `${emp.workingHours}h` : '—'}</td>
                        <td className="px-4 py-3">{getStatusBadge(emp.status, emp.isLate)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
