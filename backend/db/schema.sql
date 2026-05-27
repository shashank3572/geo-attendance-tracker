CREATE DATABASE IF NOT EXISTS geo_attendance;
USE geo_attendance;

CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','employee') DEFAULT 'employee',
  shift_start_time TIME DEFAULT '09:00:00',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE office_settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  latitude DECIMAL(10,8) NOT NULL,
  longitude DECIMAL(11,8) NOT NULL,
  radius_meters INT NOT NULL DEFAULT 100,
  late_threshold_minutes INT NOT NULL DEFAULT 15,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE attendance (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  date DATE NOT NULL,
  check_in_time DATETIME,
  check_in_lat DECIMAL(10,8),
  check_in_lng DECIMAL(11,8),
  check_out_time DATETIME,
  check_out_lat DECIMAL(10,8),
  check_out_lng DECIMAL(11,8),
  working_hours DECIMAL(5,2),
  is_late BOOLEAN DEFAULT FALSE,
  status ENUM('present','absent','half-day','missing-punch') DEFAULT 'present',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_date (user_id, date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE attendance_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  event_type ENUM('check-in','check-out','rejected','admin-edit') NOT NULL,
  timestamp DATETIME NOT NULL,
  lat DECIMAL(10,8),
  lng DECIMAL(11,8),
  distance_from_office DECIMAL(10,2),
  accepted BOOLEAN NOT NULL,
  reason VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);