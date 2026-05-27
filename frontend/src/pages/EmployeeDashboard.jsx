import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const EmployeeDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [todayStatus, setTodayStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTodayStatus();
  }, []);

  const loadTodayStatus = async () => {
    try {
      const response = await api.get('/attendance/today');
      setTodayStatus(response.data);
    } catch (err) {
      console.error('Failed to load today status', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatusIcon = () => {
    if (!todayStatus || todayStatus.status === 'not-checked-in') return { icon: '⭕', text: 'Not checked in', color: 'text-gray-500' };
    if (todayStatus.status === 'checked-in') return { icon: '✅', text: 'Checked In', color: 'text-green-600' };
    if (todayStatus.status === 'checked-out') return { icon: '🏠', text: 'Checked Out', color: 'text-blue-600' };
    return { icon: '⭕', text: 'Not checked in', color: 'text-gray-500' };
  };

  const statusInfo = getStatusIcon();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <nav className="bg-white shadow-sm px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-2xl">📍</span>
          <span className="font-bold text-gray-800">GeoSync</span>
        </div>
        <div className="flex items-center gap-3">
          {user?.role === 'admin' && (
            <Link to="/admin/dashboard" className="text-sm text-blue-600 hover:underline">
              Admin Panel
            </Link>
          )}
          <span className="text-sm text-gray-500 hidden sm:block">{user?.name}</span>
          <button onClick={handleLogout} className="text-sm text-red-500 hover:text-red-700">
            Logout
          </button>
        </div>
      </nav>

      <div className="p-4 md:p-6 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Welcome, {user?.name}!</h1>
        <p className="text-gray-500 mb-6 text-sm">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Today's Status */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Today's Status</h2>
            {loading ? (
              <div className="text-center py-4 text-gray-400">Loading...</div>
            ) : (
              <div className="text-center py-4">
                <div className="text-5xl mb-3">{statusInfo.icon}</div>
                <p className={`text-lg font-semibold ${statusInfo.color}`}>{statusInfo.text}</p>
                {todayStatus?.checkInTime && (
                  <p className="text-sm text-gray-500 mt-1">
                    In: {new Date(todayStatus.checkInTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    {todayStatus?.isLate && <span className="ml-2 text-yellow-600 text-xs">(Late)</span>}
                  </p>
                )}
                {todayStatus?.checkOutTime && (
                  <p className="text-sm text-gray-500">
                    Out: {new Date(todayStatus.checkOutTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                )}
                {todayStatus?.workingHours && (
                  <p className="text-sm font-medium text-blue-600 mt-1">{todayStatus.workingHours}h worked</p>
                )}
                {(todayStatus?.status === 'not-checked-in' || !todayStatus) && (
                  <Link to="/checkin">
                    <button className="mt-4 bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition text-sm font-medium">
                      Check In Now
                    </button>
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link to="/checkin" className="block">
                <button className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition text-sm font-medium flex items-center gap-2 justify-center">
                  📍 Check In / Out
                </button>
              </Link>
              <Link to="/history" className="block">
                <button className="w-full bg-gray-100 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-200 transition text-sm font-medium flex items-center gap-2 justify-center">
                  📅 View My History
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
