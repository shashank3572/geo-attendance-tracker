-- Run schema.sql FIRST, then this file
-- Demo passwords: admin123 / emp123

INSERT INTO users (name, email, password_hash, role, shift_start_time) VALUES
('Admin User',   'admin@demo.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin',    '09:00:00'),
('John Employee','john@demo.com',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'employee', '09:00:00'),
('Jane Employee','jane@demo.com',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'employee', '10:00:00');

-- NOTE: The hash above is for the string "password" (Laravel default test hash)
-- We need to generate a proper one. Run this instead via the seed script.

INSERT INTO office_settings (latitude, longitude, radius_meters, late_threshold_minutes) VALUES
(12.9716, 77.5946, 500, 15);
-- ^^ Bengaluru coordinates — change to your actual office lat/lng for demo!

-- Seed some attendance history to make the admin dashboard look populated
INSERT INTO attendance (user_id, date, check_in_time, check_out_time, working_hours, is_late, status) VALUES
(2, DATE_SUB(CURDATE(), INTERVAL 1 DAY), CONCAT(DATE_SUB(CURDATE(), INTERVAL 1 DAY), ' 09:05:00'), CONCAT(DATE_SUB(CURDATE(), INTERVAL 1 DAY), ' 17:30:00'), 8.42, TRUE,  'present'),
(3, DATE_SUB(CURDATE(), INTERVAL 1 DAY), CONCAT(DATE_SUB(CURDATE(), INTERVAL 1 DAY), ' 09:00:00'), CONCAT(DATE_SUB(CURDATE(), INTERVAL 1 DAY), ' 17:00:00'), 8.00, FALSE, 'present'),
(2, DATE_SUB(CURDATE(), INTERVAL 2 DAY), CONCAT(DATE_SUB(CURDATE(), INTERVAL 2 DAY), ' 09:30:00'), CONCAT(DATE_SUB(CURDATE(), INTERVAL 2 DAY), ' 17:00:00'), 7.50, TRUE,  'present'),
(3, DATE_SUB(CURDATE(), INTERVAL 2 DAY), CONCAT(DATE_SUB(CURDATE(), INTERVAL 2 DAY), ' 08:50:00'), CONCAT(DATE_SUB(CURDATE(), INTERVAL 2 DAY), ' 16:45:00'), 7.92, FALSE, 'present');
