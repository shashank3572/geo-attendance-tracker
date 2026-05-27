# GeoSync — Geo-based Attendance System

A hackathon-ready geo-fenced attendance tracker. Employees must be physically within the office radius to check in.

## Features
- 📍 GPS-based check-in / check-out with geofencing (Haversine distance)
- 🗺️ Live map showing office radius and employee location (Leaflet)
- ⏰ Late arrival detection per-employee shift
- 👥 Admin dashboard with real-time attendance overview
- 📊 Monthly reports with CSV export
- ⚙️ Configurable office location and geofence radius
- 🔐 JWT authentication with role-based access (admin / employee)

## Stack
- **Backend**: Node.js, Express 4, MySQL2, JWT, bcryptjs, dayjs
- **Frontend**: React 18, Vite, Tailwind CSS, React Leaflet, Axios

---

## Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8+ running locally
- MySQL user `root` with no password (or update `.env`)

### 1. Database Setup
```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS geo_attendance;"
mysql -u root geo_attendance < backend/db/schema.sql
```

### 2. Backend Setup
```bash
cd backend
npm install
# Edit .env if your MySQL credentials differ
npm run seed          # Creates demo users and office settings
npm run dev           # Starts on http://localhost:5000
```

### 3. Frontend Setup (new terminal)
```bash
cd frontend
npm install
npm run dev           # Starts on http://localhost:3000
```

### 4. Open the app
Visit **http://localhost:3000**

---

## Demo Accounts

| Email | Password | Role |
|-------|----------|------|
| admin@demo.com | admin123 | Admin |
| john@demo.com  | emp123   | Employee |
| jane@demo.com  | emp123   | Employee |

---

## Demo Flow (Hackathon Walkthrough)

### As Admin:
1. Login → redirected to **Admin Dashboard** (see all employee attendance)
2. Go to **Settings** → set office latitude/longitude (use "Use My Location" button)
3. Set radius to 500m for demo purposes
4. Go to **Reports** → select month → download CSV

### As Employee:
1. Login → **Employee Dashboard** (see today's status)
2. Click **Check In / Out** → click "Get My Location"
3. Map shows office geofence circle and your position
4. Click "Check In" → backend validates distance → ✅ or ❌
5. Check out same way
6. View **History** to see all records

---

## API Endpoints

| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| POST | /api/auth/login | None | Login |
| GET | /api/attendance/today | Employee | Today's status |
| POST | /api/attendance/check-in | Employee | Check in with GPS |
| POST | /api/attendance/check-out | Employee | Check out with GPS |
| GET | /api/admin/attendance/today | Admin | All employees today |
| GET | /api/admin/attendance/report?month=YYYY-MM | Admin | Monthly report |
| GET | /api/admin/attendance/report/csv?month=YYYY-MM | Admin | CSV download |
| GET | /api/settings/office | Any | Get office settings |
| PUT | /api/settings/office | Admin | Update office settings |

---

## Environment Variables (backend/.env)

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=geo_attendance
DB_PORT=3306
JWT_SECRET=geosync_hackathon_secret_2026
PORT=5000
```

---

## Known Limitations
- No refresh token / session management (JWT expires in 8h)
- Attendance history page shows current month only (employee view)
- No password change UI
- No employee management UI (add/remove employees via DB)
- Geolocation requires HTTPS in production (works on localhost)
