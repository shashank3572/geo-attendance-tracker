// run: node seed.js
// This generates real bcrypt hashes and seeds the DB

require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./db/connection');

async function seed() {
  try {
    console.log('🌱 Seeding database...');

    // Hash passwords
    const adminHash = await bcrypt.hash('admin123', 10);
    const empHash   = await bcrypt.hash('emp123', 10);

    // Clear existing data (safe for demo)
    await pool.query('DELETE FROM attendance_logs');
    await pool.query('DELETE FROM attendance');
    await pool.query('DELETE FROM office_settings');
    await pool.query('DELETE FROM users');

    // Insert users
    await pool.query(`
      INSERT INTO users (name, email, password_hash, role, shift_start_time) VALUES
      ('Admin User',    'admin@demo.com', ?, 'admin',    '09:00:00'),
      ('John Employee', 'john@demo.com',  ?, 'employee', '09:00:00'),
      ('Jane Employee', 'jane@demo.com',  ?, 'employee', '10:00:00')
    `, [adminHash, empHash, empHash]);

    console.log('✅ Users seeded');

    // Insert office settings (Bengaluru center — change for your demo)
    await pool.query(`
      INSERT INTO office_settings (latitude, longitude, radius_meters, late_threshold_minutes)
      VALUES (12.9716, 77.5946, 500, 15)
    `);
    console.log('✅ Office settings seeded (Bengaluru center, 500m radius)');

    // Seed some historical attendance
    const [users] = await pool.query("SELECT id FROM users WHERE role = 'employee'");
    const day1 = new Date(); day1.setDate(day1.getDate() - 1);
    const day2 = new Date(); day2.setDate(day2.getDate() - 2);

    const fmtDate = (d) => d.toISOString().split('T')[0];
    const fmtDT   = (d, time) => `${fmtDate(d)} ${time}`;

    for (const u of users) {
      await pool.query(`
        INSERT INTO attendance (user_id, date, check_in_time, check_out_time, working_hours, is_late, status)
        VALUES (?, ?, ?, ?, 8.00, FALSE, 'present')
      `, [u.id, fmtDate(day1), fmtDT(day1, '09:00:00'), fmtDT(day1, '17:00:00')]);

      await pool.query(`
        INSERT INTO attendance (user_id, date, check_in_time, check_out_time, working_hours, is_late, status)
        VALUES (?, ?, ?, ?, 7.50, TRUE, 'present')
      `, [u.id, fmtDate(day2), fmtDT(day2, '09:20:00'), fmtDT(day2, '16:50:00')]);
    }

    console.log('✅ Historical attendance seeded');
    console.log('\n🎉 Database ready!\n');
    console.log('Demo accounts:');
    console.log('  admin@demo.com  / admin123  (Admin)');
    console.log('  john@demo.com   / emp123    (Employee)');
    console.log('  jane@demo.com   / emp123    (Employee)');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
