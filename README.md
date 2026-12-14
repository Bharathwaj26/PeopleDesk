# PeopleDesk – Full-Stack HRMS

A full-stack Employee Management System built with **React + Vite**, **Node.js + Express (CommonJS)**, and **MySQL 8**.

## Project Structure

- `frontend-cloud/` – React + Vite + React Router + Axios + Zod + Lucide Icons
- `backend-cloud/` – Node.js + Express + mysql2 + bcrypt + JWT + Zod + Helmet + CORS + Rate Limiting
- `backend-cloud/database/schema.sql` – MySQL 8 schema (`peopledesk_hrms`, 24 tables)
- `backend-cloud/database/seeds.sql` – Initial roles, permissions, departments, designations, leave types, and settings

## Local Setup

### 1. Initialize MySQL 8 Database

```bash
mysql -u root -p < backend-cloud/database/schema.sql
mysql -u root -p < backend-cloud/database/seeds.sql
```

### 2. Configure & Run Backend

```bash
cd backend-cloud
cp .env.example .env
# Edit .env with your MySQL credentials, JWT secrets, and ADMIN_BOOTSTRAP_EMAIL / ADMIN_BOOTSTRAP_PASSWORD
npm install
npm run dev
```

Backend runs at `http://localhost:5000` (`GET /api/health` checks MySQL connectivity).

### 3. Configure & Run Frontend

```bash
cd frontend-cloud
cp .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.
