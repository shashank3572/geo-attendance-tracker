
const express = require('express');
const dayjs = require('dayjs');

const router = express.Router();


// DEMO IN-MEMORY STATUS
let currentStatus = 'checked-out';

let lastCheckIn = null;

let lastCheckOut = null;

let workingHours = null;


const nowUTC = () =>
  dayjs().format('YYYY-MM-DD HH:mm:ss');


// GET TODAY STATUS
router.get('/today', async (req, res) => {

  try {

    res.json({
      status: currentStatus,
      checkInTime: lastCheckIn,
      checkOutTime: lastCheckOut,
      workingHours,
      isLate: false
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: 'Server error'
    });

  }
});


// CHECK IN
router.post('/check-in', async (req, res) => {

  try {

    // Prevent double check-in
    if (currentStatus === 'checked-in') {

      return res.status(409).json({
        error: 'Already checked in'
      });

    }

    const now = nowUTC();

    currentStatus = 'checked-in';

    lastCheckIn = now;

    lastCheckOut = null;

    workingHours = null;

    res.json({
      success: true,
      message: 'Check-in successful',
      checkInTime: now
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: 'Server error'
    });

  }
});


// CHECK OUT
router.post('/check-out', async (req, res) => {

  try {

    // Prevent invalid checkout
    if (currentStatus !== 'checked-in') {

      return res.status(400).json({
        error: 'No active check-in found'
      });

    }

    const now = nowUTC();

    currentStatus = 'checked-out';

    lastCheckOut = now;

    // Calculate fake demo hours
    try {

      const checkIn =
        new Date(lastCheckIn);

      const checkOut =
        new Date(now);

      const diffMs =
        checkOut - checkIn;

      workingHours =
        (
          diffMs /
          (1000 * 60 * 60)
        ).toFixed(1);

    } catch (e) {

      workingHours = 8;
    }

    res.json({
      success: true,
      message: 'Check-out successful',
      workingHours,
      checkOutTime: now
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: 'Server error'
    });

  }
});


// RESET
router.delete('/reset', async (req, res) => {

  try {

    currentStatus = 'checked-out';

    lastCheckIn = null;

    lastCheckOut = null;

    workingHours = null;

    res.json({
      success: true,
      message: 'Attendance reset successful'
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: 'Reset failed'
    });

  }
});

module.exports = router;