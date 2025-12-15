# NGO Impact Tracker

A scalable web application for NGOs to report their impact data. Built with Flask (Backend) and React (Frontend).

## Tech Stack
- **Backend:** Flask, SQLAlchemy, PostgreSQL, Pandas
- **Frontend:** React, Vite, TailwindCSS, Recharts
- **Database:** PostgreSQL (with Idempotency checks)

## Features
- **Single Report Submission:** Manual entry form with validation.
- **Bulk Upload:** CSV upload with background processing (async).
- **Admin Dashboard:** Aggregated metrics (People Helped, Funds Utilized, etc.).
- **Progress Tracking:** Real-time job status for bulk uploads.

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+
- PostgreSQL database (or update `database.py` to use SQLite)

### Backend
1. Navigate to `backend/`:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Set environment variables (Optional, defaults to local Postgres):
   ```bash
   # Windows (PowerShell)
   $env:DATABASE_URL="postgresql://user:password@localhost:5432/ngo_reports"
   ```
4. Run the server:
   ```bash
   python app.py
   ```
   Server runs on `http://localhost:5000`.

### Frontend
1. Navigate to `frontend/`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   App runs on `http://localhost:5173`.

## API Usage

- **POST /api/report**: Submit JSON report.
- **POST /api/reports/upload**: Upload CSV file.
- **GET /api/dashboard?month=YYYY-MM**: Get stats.

## License
MIT
