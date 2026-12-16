# UMIS Deployment Guide

## Backend → Render

### Step 1: Create a PostgreSQL database on Render
1. Go to [render.com](https://render.com) → New → PostgreSQL
2. Name: `umis-db`, Plan: Free
3. Copy the **External Database URL**

### Step 2: Create a Web Service on Render
1. New → Web Service → Connect your GitHub repo
2. Settings:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Node version**: 18+

### Step 3: Set Environment Variables on Render
```
NODE_ENV=production
DATABASE_URL=<paste your PostgreSQL connection string>
JWT_SECRET=<generate a 64-char random string>
JWT_REFRESH_SECRET=<generate another 64-char random string>
JWT_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=12
ALLOWED_ORIGINS=https://your-student-portal.vercel.app,https://your-staff-portal.vercel.app,https://your-admin-portal.vercel.app,https://your-it-portal.vercel.app
```

### Step 4: Run migrations & seed after first deploy
In Render Shell or locally pointing at your Render DB:
```bash
npm run migrate   # creates all 20+ tables
npm run seed      # seeds 15 roles + demo accounts
```

---

## Portals → Vercel (repeat for each portal)

### Student Portal
1. Import repo on [vercel.com](https://vercel.com)
2. **Root Directory**: `student-portal`
3. **Build Command**: `npm run build`
4. **Output Directory**: `dist`
5. **Environment Variables**:
   ```
   VITE_API_URL=https://your-backend.onrender.com
   VITE_PORTAL=student
   ```

### Staff Portal
- Root Directory: `staff-portal`
- `VITE_API_URL=https://your-backend.onrender.com`
- `VITE_PORTAL=staff`

### Admin Portal
- Root Directory: `admin-portal`
- `VITE_API_URL=https://your-backend.onrender.com`
- `VITE_PORTAL=admin`

### IT Portal
- Root Directory: `it-portal`
- `VITE_API_URL=https://your-backend.onrender.com`
- `VITE_PORTAL=it`

---

## Running Locally

### 1. Backend
```bash
cd backend
cp .env.example .env
# Edit .env — add DATABASE_URL pointing to your local or cloud PostgreSQL
npm install
npm run migrate
npm run seed
npm run dev
# Server runs on http://localhost:5000
```

### 2. Student Portal
```bash
cd student-portal
cp .env.example .env
# VITE_API_URL=http://localhost:5000
npm install
npm run dev
# Runs on http://localhost:5173
```

### 3. Staff Portal
```bash
cd staff-portal && npm install && npm run dev
# Runs on http://localhost:5174
```

### 4. Admin Portal
```bash
cd admin-portal && npm install && npm run dev
# Runs on http://localhost:5175
```

### 5. IT Portal
```bash
cd it-portal && npm install && npm run dev
# Runs on http://localhost:5176
```

---

## Demo Accounts (after seeding)

| Portal  | Username     | Password       | Role              |
|---------|-------------|----------------|-------------------|
| Student | 28067/2024  | Student@123    | Student           |
| Staff   | lecturer01  | Lecturer@123   | Lecturer          |
| Admin   | superadmin  | Admin@12345    | Super Administrator |
| IT      | itsupport   | ITSupport@123  | IT Support Officer |

---

## API Endpoints Summary

| Method | Endpoint                              | Description                        |
|--------|---------------------------------------|------------------------------------|
| POST   | /api/auth/login                       | Login (requires portal field)      |
| GET    | /api/auth/me                          | Get current user                   |
| GET    | /api/courses                          | List all courses                   |
| GET    | /api/courses/my-courses               | Student/lecturer courses           |
| POST   | /api/courses                          | HOD creates a course               |
| POST   | /api/attendance/sessions              | Lecturer opens attendance session  |
| POST   | /api/attendance/rfid                  | RFID/NFC tap attendance            |
| GET    | /api/attendance/student/me            | Student attendance summary         |
| GET    | /api/marks/student/me                 | Student published marks            |
| POST   | /api/marks                            | Lecturer enters a mark             |
| POST   | /api/marks/grade-sheet/:id/submit     | Lecturer submits grade sheet       |
| PATCH  | /api/marks/grade-sheet/:id/approve    | HOD approves/returns               |
| PATCH  | /api/marks/grade-sheet/:id/publish    | Registrar publishes results        |
| GET    | /api/finance/invoices                 | List invoices                      |
| POST   | /api/finance/invoices                 | Create invoice                     |
| POST   | /api/finance/payments                 | Record payment                     |
| PATCH  | /api/finance/payments/:id/verify      | Accountant verifies payment        |
| GET    | /api/requests                         | List requests                      |
| POST   | /api/requests                         | Student submits request            |
| PATCH  | /api/requests/:id/status              | Staff responds to request          |
| GET    | /api/users                            | Admin lists all users              |
| POST   | /api/users                            | Admin creates user                 |
| GET    | /api/users/roles                      | List all 15 roles                  |
| GET    | /api/notifications                    | User notifications                 |
| GET    | /health                               | System health check                |
