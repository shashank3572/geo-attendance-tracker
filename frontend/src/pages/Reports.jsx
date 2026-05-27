
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Reports = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const now = new Date();

  const [month, setMonth] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  );

  useEffect(() => {
    loadReports();
  }, [month]);

  const loadReports = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem('token');

      const res = await api.get(
        `/admin/attendance/report?month=${month}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setReports(res.data);
      setError(null);

    } catch (err) {
      console.error(err);
      setError('Failed to load reports');

    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = async () => {
    try {
      const token = localStorage.getItem('token');

      console.log("TOKEN:", token);

      const response = await api.get(
        `/admin/attendance/report/csv?month=${month}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], {
        type: 'text/csv'
      });

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement('a');

      link.href = url;
      link.download = `attendance-report-${month}.csv`;

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);

    } catch (err) {
      console.error(err);

      if (err.response) {
        console.log(err.response.data);
      }

      alert('Failed to download CSV');
    }
  };

  const formatDT = (dt) =>
    dt
      ? new Date(dt).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit'
        })
      : '—';

  const formatDate = (d) =>
    d
      ? new Date(d).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short'
        })
      : '—';

  const stats = {
    total: reports.length,
    present: reports.filter(r => r.status === 'present').length,
    late: reports.filter(r => r.is_late).length,
    totalHours: reports
      .reduce((s, r) => s + parseFloat(r.working_hours || 0), 0)
      .toFixed(1),
  };

  return (
    <div className="min-h-screen bg-gray-50">

      <nav className="bg-white shadow-sm px-4 py-3 flex justify-between items-center">
        <span className="font-bold text-gray-800 flex items-center gap-2">
          <span>📍</span>
          GeoSync Admin
        </span>

        <div className="flex items-center gap-3 text-sm">
          <Link
            to="/admin/dashboard"
            className="text-blue-600 hover:underline"
          >
            Dashboard
          </Link>

          <Link
            to="/admin/settings"
            className="text-blue-600 hover:underline"
          >
            Settings
          </Link>

          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="text-red-500"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="p-4 md:p-6 max-w-7xl mx-auto">

        <div className="bg-teal-600 rounded-xl p-6 text-white mb-6">
          <h1 className="text-2xl font-bold">
            Attendance Reports
          </h1>

          <p className="text-teal-100 text-sm">
            Monthly attendance data for all employees
          </p>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-xl shadow p-4 mb-6 flex flex-wrap gap-4 items-end">

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Month
            </label>

            <input
              type="month"
              value={month}
              onChange={e => setMonth(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
            />
          </div>

          <button
            onClick={downloadCSV}
            disabled={reports.length === 0}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm font-medium"
          >
            📥 Download CSV
          </button>

        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">

          {[
            {
              label: 'Records',
              value: stats.total,
              bg: 'bg-blue-600'
            },
            {
              label: 'Present',
              value: stats.present,
              bg: 'bg-green-600'
            },
            {
              label: 'Late',
              value: stats.late,
              bg: 'bg-yellow-600'
            },
            {
              label: 'Total Hours',
              value: `${stats.totalHours}h`,
              bg: 'bg-purple-600'
            },
          ].map(s => (

            <div
              key={s.label}
              className={`${s.bg} rounded-lg p-4 text-white text-center`}
            >
              <p className="text-white/80 text-xs mb-1">
                {s.label}
              </p>

              <p className="text-2xl font-bold">
                {s.value}
              </p>
            </div>

          ))}

        </div>

        {loading ? (

          <div className="bg-white rounded-xl shadow p-12 text-center text-gray-400">
            Loading...
          </div>

        ) : error ? (

          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            {error}
          </div>

        ) : reports.length === 0 ? (

          <div className="bg-white rounded-xl shadow p-8 text-center text-gray-500">
            No records for {month}
          </div>

        ) : (

          <div className="bg-white rounded-xl shadow overflow-hidden">

            <div className="overflow-x-auto">

              <table className="min-w-full divide-y divide-gray-200">

                <thead className="bg-gray-50">

                  <tr>

                    {[
                      'Date',
                      'Employee',
                      'Check In',
                      'Check Out',
                      'Hours',
                      'Status'
                    ].map(h => (

                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                      >
                        {h}
                      </th>

                    ))}

                  </tr>

                </thead>

                <tbody className="bg-white divide-y divide-gray-200">

                  {reports.map((r, i) => (

                    <tr key={i} className="hover:bg-gray-50">

                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {formatDate(r.date)}
                      </td>

                      <td className="px-4 py-3">

                        <div className="text-sm font-medium text-gray-900">
                          {r.name}
                        </div>

                        <div className="text-xs text-gray-500">
                          {r.email}
                        </div>

                      </td>

                      <td className="px-4 py-3 text-sm">

                        {formatDT(r.check_in_time)}

                        {r.is_late && (
                          <span className="ml-1 text-xs text-yellow-600">
                            (Late)
                          </span>
                        )}

                      </td>

                      <td className="px-4 py-3 text-sm">
                        {formatDT(r.check_out_time)}
                      </td>

                      <td className="px-4 py-3 text-sm font-medium">

                        {r.working_hours
                          ? `${r.working_hours}h`
                          : '—'}

                      </td>

                      <td className="px-4 py-3">

                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            r.status === 'present'
                              ? 'bg-green-100 text-green-700'
                              : r.status === 'absent'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {r.status}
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

export default Reports;
