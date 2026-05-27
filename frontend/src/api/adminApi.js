import api from './axios';

// Get today's attendance for all employees (admin only)
export const getTodayAttendance = async () => {
  const response = await api.get('/admin/attendance/today');
  return response.data;
};

// Get monthly report (admin only)
// month format: 'YYYY-MM'
export const getMonthlyReport = async (month) => {
  const response = await api.get(`/admin/attendance/report?month=${month}`);
  return response.data;
};

// Get office settings
export const getOfficeSettings = async () => {
  const response = await api.get('/settings/office');
  return response.data;
};

// Update office settings (admin only)
export const updateOfficeSettings = async (settings) => {
  // Backend expects: latitude, longitude, radius_meters, late_threshold_minutes
  const response = await api.put('/settings/office', {
    latitude: parseFloat(settings.latitude),
    longitude: parseFloat(settings.longitude),
    radius_meters: parseInt(settings.radius_meters || settings.radiusMeters),
    late_threshold_minutes: parseInt(settings.late_threshold_minutes || settings.lateThresholdMinutes || 15),
  });
  return response.data;
};
