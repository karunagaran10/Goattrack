# GoatTrack — Smart Goat Farm Management System

> **Tagline:** Every Goat, Every Movement, Every Record — Tracked in One System.

GoatTrack is a centralized full-stack web application designed to manage goat profiles, daily OUT/IN movement tracking, health records, vaccinations, feeding, weight growth, breeding, sales/expenses, and management reporting.

---

## Key Features

- **Authentication & RBAC**: Secure JWT authentication with role-based permissions (`ADMIN`, `STAFF`, `VETERINARIAN`).
- **Goat Registry**: Comprehensive profiles, breed/gender/status filters, weight growth history, and duplicate Tag ID validation.
- **Daily Movement Tracking**:
  - **OUT Rule**: Ensures goat exists, is active, and is not already OUT before logging movement.
  - **IN Rule**: Validates active OUT movement exists and calculates duration automatically.
  - **Overdue Detection**: Automated background monitor and visual alerts when current time exceeds expected return time.
- **Veterinary & Health**: Disease checkups, prescribed medicine, treatments, and follow-up date tracking.
- **Vaccination Schedule**: PPR, FMD, Goat Pox logs with upcoming 30-day due alerts.
- **Feeding & Weight**: Feed types, quantity (kg), water status, feed costs, and visual growth curve charts.
- **Breeding & Reproduction**: Heat dates, mating pairs, automated 150-day gestation delivery calculator, and kid records.
- **Finance**: Livestock sales, buyer details, purchase vs sale price, auto-calculated net profit, and farm expense logger.
- **Reports & Exports**: Daily/monthly movement summaries, financial summaries, CSV data export, and print support.

---

## Quick Start (Local Development)

### 1. Install Dependencies

In the root directory, install root, backend, and frontend packages:
```bash
npm run install-all
```

Or install separately:
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Run the Application

Start both the backend server (Port 5000) and React frontend (Port 3000) concurrently:
```bash
npm run dev
```

Or run backend server:
```bash
npm run server
```

The database (`goattrack.db`) will auto-create and seed demo data on first startup!

---

## Default Demo Login Accounts

| Role | Email | Password | Access Rights |
|---|---|---|---|
| **Admin** | `admin@goattrack.com` | `Admin@123` | Full access to system, users, finance, settings |
| **Staff** | `staff@goattrack.com` | `Staff@123` | View goats, record OUT/IN movement, basic health |
| **Veterinarian** | `vet@goattrack.com` | `Vet@123` | Manage health, vaccines, treatments, checkups |

---

## Tech Stack

- **Frontend**: React.js (v18), React Router v6, Tailwind CSS, Lucide Icons, Axios.
- **Backend**: Node.js, Express.js REST API, bcryptjs, jsonwebtoken, express-validator.
- **Database**: Flexible dual database layer:
  - **SQLite (Default)**: Embedded `sqlite3` for zero-setup local running.
  - **MySQL (Production)**: Full MySQL schema provided in `backend/schema.sql`.

---

## MySQL Production Setup

To connect GoatTrack to an external MySQL server, set the following environment variables in `backend/.env`:

```env
PORT=5000
DB_DRIVER=mysql
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=goattrack
JWT_SECRET=your_secure_random_jwt_secret
```

Import `backend/schema.sql` into MySQL:
```bash
mysql -u root -p < backend/schema.sql
```
