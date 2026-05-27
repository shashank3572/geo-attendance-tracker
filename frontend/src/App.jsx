import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Employee pages
import Login from './pages/Login';
import EmployeeDashboard from './pages/EmployeeDashboard';
import CheckIn from './pages/CheckIn';
import AttendanceHistory from './pages/AttendanceHistory';

// Admin pages (YOURS)
import AdminDashboard from './pages/AdminDashboard';
import OfficeSettings from './pages/OfficeSettings';
import Reports from './pages/Reports';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          {/* Employee Routes */}
          <Route element={<ProtectedRoute allowedRoles={['employee', 'admin']} />}>
            <Route path="/dashboard" element={<EmployeeDashboard />} />
            <Route path="/checkin" element={<CheckIn />} />
            <Route path="/history" element={<AttendanceHistory />} />
          </Route>
          
          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/settings" element={<OfficeSettings />} />
            <Route path="/admin/reports" element={<Reports />} />
          </Route>
          
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;