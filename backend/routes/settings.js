const express = require('express');
const pool = require('../db/connection');
const { verifyToken, isAdmin } = require('../middleware/auth');
const router = express.Router();

// GET /api/settings/office
router.get('/office', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT latitude, longitude, radius_meters, late_threshold_minutes FROM office_settings LIMIT 1');
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Office settings not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/settings/office (admin only)
router.put('/office', verifyToken, isAdmin, async (req, res) => {
  const { latitude, longitude, radius_meters, late_threshold_minutes } = req.body;
  
  if (!latitude || !longitude || !radius_meters || !late_threshold_minutes) {
    return res.status(400).json({ error: 'All fields required: latitude, longitude, radius_meters, late_threshold_minutes' });
  }

  try {
    await pool.query(
      `UPDATE office_settings 
       SET latitude = ?, longitude = ?, radius_meters = ?, late_threshold_minutes = ?
       WHERE id = (SELECT id FROM (SELECT id FROM office_settings LIMIT 1) AS temp)`,
      [latitude, longitude, radius_meters, late_threshold_minutes]
    );
    res.json({ success: true, message: 'Office settings updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;