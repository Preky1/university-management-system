# UMIS — University Management Information System

> One university. Four portals. One backend. One database. Fifteen roles.

---

## Project Structure

```
umis/
├── backend/                   ← Node.js + Express API  →  deploy to Render
│   ├── src/
│   │   ├── config/            ← database.ts, constants.ts (15 roles)
│   │   ├── controllers/       ← auth, academic, attendance, finance, requests
│   │   ├── database/
│   │   │   ├── migrations/    ← 001_initial_schema.sql (20+ tables)
│   │   │   ├── migrate.ts     ← run: npm run migrate
│   │   │   └── seed.ts        ← run: npm run seed
│   │   ├── middleware/        ← JWT auth, role guard, error handler
│   │   ├── routes/            ← all REST API routes
│   │   └── index.ts           ← Express server entry point
│   ├── .env.example
│   ├── package.json
│   ├── render.yaml            ← Render deployment config
│   └── tsconfig.json
│
├── frontend/                  ← 4 React + Vite portals  →  deploy to Vercel
│   ├── student-portal/        ← port 5173  (Student role)
│   ├── staff-portal/          ← port 5174  (Lecturer, HOD, Dean, Registrar, Accountant…)
│   ├── admin-portal/          ← port 5175  (Super Admin, University Admin, Vice Chancellor)
│   ├── it-portal/             ← port 5176  (IT Support Officer)
│   └── shared/types/          ← shared TypeScript interfaces
│
├── .gitignore
├── package.json               ← root convenience scripts
└── README.md
```

---

## Tech Stack

| Layer        | Technology                              |
|--------------|-----------------------------------------|
| Frontend     | React 18 + Vite + TypeScript + Tailwind CSS |
| Backend      | Node.js + Express + TypeScript          |
| Database     | PostgreSQL                              |
| Auth         | JWT (jsonwebtoken + bcryptjs)           |
| HTTP Client  | Axios                                   |
| State        | useSyncExternalStore + localStorage     |
| Data Fetching| TanStack React Query v5                 |
| Deploy (API) | Render                                  |
| Deploy (UI)  | Vercel                                  |

---

## 15 Roles Across 4 Portals

| Portal           | Roles                                                                                 |
|------------------|---------------------------------------------------------------------------------------|
| Student Portal   | Student                                                                               |
| Staff Portal     | Lecturer, Head of Department, Dean, Academic Registrar, Accountant, Finance Manager, Librarian, Hostel Manager, HR Manager, Student Affairs Officer |
| Admin Portal     | Super Administrator, University Administrator, Vice Chancellor / Rector               |
| IT Portal        | IT Support Officer                                                                    |

---

## ═══════════════════════════════════════
## HOSTING — STEP BY STEP
## ═══════════════════════════════════════

---

## PART 1 — HOST THE BACKEND ON RENDER

### Step 1 — Create a free PostgreSQL database

1. Go to **https://render.com** and sign up / sign in
2. Click **New +** → **PostgreSQL**
3. Fill in:
   - **Name**: `umis-db`
   - **Database**: `umis_db`
   - **User**: `umis_user`
   - **Plan**: Free
4. Click **Create Database**
5. Wait ~1 minute, then copy the **External Database URL** — looks like:
   ```
   postgresql://umis_user:PASSWORD@dpg-xxxxx.render.com/umis_db
   ```
   Save this — you will need it in Step 3.

---

### Step 2 — Create the Web Service

1. Click **New +** → **Web Service**
2. Connect your GitHub account and select the repo:
   ```
   Preky1/university-management-system
   ```
3. Fill in:
   | Field | Value |
   |-------|-------|
   | **Name** | `umis-backend` |
   | **Root Directory** | `backend` |
   | **Runtime** | `Node` |
   | **Build Command** | `npm install && npm run build` |
   | **Start Command** | `npm start` |
   | **Plan** | Free |

4. Click **Create Web Service**

---

### Step 3 — Add Environment Variables on Render

In your Web Service → **Environment** tab, add these:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | *(paste your External Database URL from Step 1)* |
| `JWT_SECRET` | *(generate: any 64-char random string)* |
| `JWT_REFRESH_SECRET` | *(generate: another 64-char random string)* |
| `JWT_EXPIRES_IN` | `7d` |
| `BCRYPT_SALT_ROUNDS` | `12` |
| `ALLOWED_ORIGINS` | *(leave blank for now — fill after Vercel deploys)* |

> **Generate a secret quickly:** Go to https://generate-secret.vercel.app/64

Click **Save Changes** → Render will redeploy.

---

### Step 4 — Run migrations and seed data

After the first deploy succeeds, open **Render Shell** (tab in your service) and run:

```bash
npm run migrate
```
This creates all 20+ database tables.

```bash
npm run seed
```
This creates all 15 roles and 4 demo accounts.

Your backend URL will be:
```
https://umis-backend.onrender.com
```

Test it: open `https://umis-backend.onrender.com/health` in your browser.
You should see: `{"status":"ok","db":"connected"}`

---

## PART 2 — HOST THE FRONTEND PORTALS ON VERCEL

Deploy each portal as a **separate Vercel project**.
Repeat Steps A–D four times (once per portal).

---

### Portal 1 — Student Portal

**A. Import to Vercel**
1. Go to **https://vercel.com** → Sign in
2. Click **Add New** → **Project**
3. Import from GitHub: `Preky1/university-management-system`

**B. Configure the project**
| Field | Value |
|-------|-------|
| **Project Name** | `umis-student` |
| **Root Directory** | `frontend/student-portal` |
| **Framework Preset** | Vite |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Install Command** | `npm install` |

**C. Add Environment Variables**
| Key | Value |
|-----|-------|
| `VITE_API_URL` | `https://umis-backend.onrender.com` |
| `VITE_PORTAL` | `student` |

**D. Click Deploy**

Your student portal URL: `https://umis-student.vercel.app`

---

### Portal 2 — Staff Portal

Same steps, different settings:
| Field | Value |
|-------|-------|
| **Project Name** | `umis-staff` |
| **Root Directory** | `frontend/staff-portal` |
| `VITE_API_URL` | `https://umis-backend.onrender.com` |
| `VITE_PORTAL` | `staff` |

URL: `https://umis-staff.vercel.app`

---

### Portal 3 — Admin Portal

| Field | Value |
|-------|-------|
| **Project Name** | `umis-admin` |
| **Root Directory** | `frontend/admin-portal` |
| `VITE_API_URL` | `https://umis-backend.onrender.com` |
| `VITE_PORTAL` | `admin` |

URL: `https://umis-admin.vercel.app`

---

### Portal 4 — IT Control Portal

| Field | Value |
|-------|-------|
| **Project Name** | `umis-it` |
| **Root Directory** | `frontend/it-portal` |
| `VITE_API_URL` | `https://umis-backend.onrender.com` |
| `VITE_PORTAL` | `it` |

URL: `https://umis-it.vercel.app`

---

## PART 3 — CONNECT BACKEND CORS TO YOUR PORTALS

After all 4 portals deploy, go back to **Render → umis-backend → Environment** and update:

| Key | Value |
|-----|-------|
| `ALLOWED_ORIGINS` | `https://umis-student.vercel.app,https://umis-staff.vercel.app,https://umis-admin.vercel.app,https://umis-it.vercel.app` |

Click **Save Changes** — Render redeploys automatically.

---

## DONE — Your live URLs

| Portal | URL |
|--------|-----|
| 🎓 Student | https://umis-student.vercel.app |
| 👨‍🏫 Staff | https://umis-staff.vercel.app |
| 🔧 Admin | https://umis-admin.vercel.app |
| 💻 IT Control | https://umis-it.vercel.app |
| ⚙️ Backend API | https://umis-backend.onrender.com |
| ❤️ Health Check | https://umis-backend.onrender.com/health |

---

## Demo Accounts (after seeding)

| Portal | Username | Password | Role |
|--------|----------|----------|------|
| Student | `28067/2024` | `Student@123` | Student |
| Staff | `lecturer01` | `Lecturer@123` | Lecturer |
| Admin | `superadmin` | `Admin@12345` | Super Administrator |
| IT | `itsupport` | `ITSupport@123` | IT Support Officer |

---

## Running Locally

### 1. Clone the repo
```bash
git clone https://github.com/Preky1/university-management-system.git
cd university-management-system
```

### 2. Set up the backend
```bash
cd backend
cp .env.example .env
# Open .env and fill in:
#   DATABASE_URL=postgresql://user:pass@localhost:5432/umis_db
#   JWT_SECRET=any-long-random-string
#   JWT_REFRESH_SECRET=another-long-random-string
npm install
npm run migrate
npm run seed
npm run dev
# API running at http://localhost:5000
# Health: http://localhost:5000/health
```

### 3. Run a portal
```bash
# Student portal
cd frontend/student-portal
cp .env.example .env
# VITE_API_URL=http://localhost:5000
npm install
npm run dev
# Open http://localhost:5173
```

### All portals at once (4 terminals)
```bash
cd frontend/student-portal && npm run dev  # :5173
cd frontend/staff-portal   && npm run dev  # :5174
cd frontend/admin-portal   && npm run dev  # :5175
cd frontend/it-portal      && npm run dev  # :5176
```

---

## API Quick Reference

| Method | Endpoint | Who |
|--------|----------|-----|
| POST | `/api/auth/login` | Everyone (send `portal` field) |
| GET | `/api/auth/me` | Authenticated |
| GET | `/api/courses` | All staff + students |
| GET | `/api/courses/my-courses` | Student / Lecturer |
| POST | `/api/courses` | HOD |
| POST | `/api/attendance/sessions` | Lecturer |
| POST | `/api/attendance/rfid` | RFID reader device |
| GET | `/api/attendance/student/me` | Student |
| GET | `/api/marks/student/me` | Student (published only) |
| POST | `/api/marks` | Lecturer |
| POST | `/api/marks/grade-sheet/:id/submit` | Lecturer |
| PATCH | `/api/marks/grade-sheet/:id/approve` | HOD |
| PATCH | `/api/marks/grade-sheet/:id/publish` | Registrar |
| GET | `/api/finance/invoices` | Student / Accountant |
| POST | `/api/finance/invoices` | Student / Accountant |
| POST | `/api/finance/payments` | Student |
| PATCH | `/api/finance/payments/:id/verify` | Accountant |
| GET | `/api/requests` | Student (own) / Staff |
| POST | `/api/requests` | Student |
| PATCH | `/api/requests/:id/status` | Staff |
| GET | `/api/users` | Super Admin / IT |
| POST | `/api/users` | Super Admin |
| GET | `/api/users/roles` | All authenticated |
| GET | `/health` | Public |
