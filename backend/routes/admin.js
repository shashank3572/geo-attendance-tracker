const express = require('express');
const pool = require('../db/connection');
const { verifyToken, isAdmin } = require('../middleware/auth');
const dayjs = require('dayjs');
const router = express.Router();

// GET /api/admin/attendance/today
router.get('/attendance/today', verifyToken, isAdmin, async (req, res) => {
  const today = dayjs().format('YYYY-MM-DD'); // compute per request, not at startup
  try {
    const [rows] = await pool.query(`
      SELECT 
        u.id, u.name, u.email, u.shift_start_time,
        a.id as attendance_id,
        a.check_in_time, a.check_out_time, a.working_hours, a.is_late, a.status,
        CASE 
          WHEN a.check_in_time IS NULL THEN 'absent'
          WHEN a.check_in_time IS NOT NULL AND a.check_out_time IS NULL THEN 'missing-punch'
          WHEN a.check_out_time IS NOT NULL THEN 'present'
          ELSE 'absent'
        END as today_status
      FROM users u
      LEFT JOIN attendance a ON u.id = a.user_id AND a.date = ?
      WHERE u.role = 'employee'
      ORDER BY u.name
    `, [today]);

    // Format dates for readability
    const formatted = rows.map(row => ({
      id: row.id,
      name: row.name,
      email: row.email,
      shiftStart: row.shift_start_time,
      checkIn: row.check_in_time ? dayjs(row.check_in_time).format('HH:mm:ss') : null,
      checkOut: row.check_out_time ? dayjs(row.check_out_time).format('HH:mm:ss') : null,
      workingHours: row.working_hours,
      isLate: row.is_late === 1,
      status: row.today_status
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/admin/attendance/report?month=YYYY-MM
router.get('/attendance/report', verifyToken, isAdmin, async (req, res) => {
  const { month } = req.query;
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return res.status(400).json({ error: 'Month parameter required in format YYYY-MM' });
  }

  const startDate = `${month}-01`;
  const endDate = dayjs(startDate).endOf('month').format('YYYY-MM-DD');

  try {
    const [rows] = await pool.query(`
      SELECT 
        u.name, u.email,
        a.date, a.check_in_time, a.check_out_time, a.working_hours, a.is_late, a.status
      FROM attendance a
      JOIN users u ON a.user_id = u.id
      WHERE a.date BETWEEN ? AND ?
      ORDER BY a.date DESC, u.name
    `, [startDate, endDate]);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/admin/attendance/report/csv?month=YYYY-MM
router.get('/attendance/report/csv', verifyToken, isAdmin, async (req, res) => {
  const { month } = req.query;
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return res.status(400).json({ error: 'Month parameter required in format YYYY-MM' });
  }

  const startDate = `${month}-01`;
  const endDate = dayjs(startDate).endOf('month').format('YYYY-MM-DD');

  try {
    const [rows] = await pool.query(`
      SELECT 
        u.name, u.email,
        a.date, a.check_in_time, a.check_out_time, a.working_hours, 
        CASE WHEN a.is_late THEN 'Late' ELSE 'On Time' END as late_status,
        a.status
      FROM attendance a
      JOIN users u ON a.user_id = u.id
      WHERE a.date BETWEEN ? AND ?
      ORDER BY a.date DESC, u.name
    `, [startDate, endDate]);

    // Convert rows to CSV string
    const headers = ['Name', 'Email', 'Date', 'Check In', 'Check Out', 'Working Hours', 'Late Status', 'Status'];
    const csvRows = [headers];

    for (const row of rows) {
      csvRows.push([
        row.name,
        row.email,
        dayjs(row.date).format('YYYY-MM-DD'),
        row.check_in_time ? dayjs(row.check_in_time).format('HH:mm:ss') : '',
        row.check_out_time ? dayjs(row.check_out_time).format('HH:mm:ss') : '',
        row.working_hours || '',
        row.late_status,
        row.status
      ]);
    }

    const csvString = csvRows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=attendance_${month}.csv`);
    res.send(csvString);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;