import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const AttendanceHistory = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      // Get last 30 days of attendance using the admin report endpoint for self
      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const response = await api.get(`/admin/attendance/report?month=${month}`);
      // Filter to only this user's records
      const myRecords = response.data.filter(r => r.email === user?.email);
      setHistory(myRecords);
    } catch (err) {
      // Fallback: try today's status at minimum
      try {
        const todayRes = await api.get('/attendance/today');
        if (todayRes.data.status !== 'not-checked-in') {
          const today = new Date().toISOString().split('T')[0];
          setHistory([{
            date: today,
            check_in_time: todayRes.data.checkInTime,
            check_out_time: todayRes.data.checkOutTime,
            working_hours: todayRes.data.workingHours,
            is_late: todayRes.data.isLate,
            status: 'present',
          }]);
        } else {
          setHistory([]);
        }
      } catch {
        setError('Failed to load attendance history');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dt) => {
    if (!dt) return '—';
    return new Date(dt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dt) => {
    if (!dt) return '—';
    return new Date(dt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm px-4 py-3 flex justify-between items-center">
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="text-2xl">📍</span>
          <span className="font-bold text-gray-800">GeoSync</span>
        </Link>
        <Link to="/dashboard" className="text-sm text-blue-600 hover:underline">← Dashboard</Link>
      </nav>

      <div className="p-4 md:p-6 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">My Attendance History</h1>

        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">{error}</div>
        ) : history.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-8 text-center text-gray-500">
            No attendance records found. <Link to="/checkin" className="text-blue-600 underline">Check in now!</Link>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check In</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check Out</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hours</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {history.map((record, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{formatDate(record.date)}</td>
                      <td className="px-4 py-3">
                        {formatTime(record.check_in_time)}
                        {record.is_late && <span className="ml-2 text-xs text-yellow-600">(Late)</span>}
                      </td>
                      <td className="px-4 py-3">{formatTime(record.check_out_time)}</td>
                      <td className="px-4 py-3 font-medium">{record.working_hours ? `${record.working_hours}h` : '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          record.status === 'present' ? 'bg-green-100 text-green-700' :
                          record.status === 'absent' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceHistory;
