# UMIS — University Management Information System

One university. Four portals. One backend. One database. Fifteen roles.

## Stack
| Layer | Technology |
|-------|-----------|
| Frontend (4 portals) | React 18 + Vite + TypeScript + Tailwind CSS |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL |
| Auth | JWT + bcrypt |
| Frontend deploy | Vercel |
| Backend deploy | Render |

## Portals
| Portal | URL (prod) | Roles |
|--------|-----------|-------|
| Student | student.umis.edu | Student |
| Staff | staff.umis.edu | Lecturer, HOD, Dean, Registrar, Accountant, Finance Manager, Librarian, Hostel Manager, HR Manager, Student Affairs Officer |
| Admin | admin.umis.edu | Super Admin, University Admin, Vice Chancellor |
| IT | it.umis.edu | IT Support Officer |

## Project Structure
```
umis/
├── backend/          # Node.js + Express API (deploy to Render)
├── student-portal/   # React + Vite (deploy to Vercel)
├── staff-portal/     # React + Vite (deploy to Vercel)
├── admin-portal/     # React + Vite (deploy to Vercel)
├── it-portal/        # React + Vite (deploy to Vercel)
└── shared/           # Shared TypeScript types
```

## Quick Start

### Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in your DB credentials
npm run migrate
npm run seed
npm run dev
```

### Any Portal (e.g. student)
```bash
cd student-portal
npm install
cp .env.example .env   # set VITE_API_URL
npm run dev
```

## Deployment

### Backend → Render
1. Create a new **Web Service** on Render
2. Connect your repo, set root to `backend/`
3. Build command: `npm install && npm run build`
4. Start command: `npm start`
5. Add environment variables from `.env.example`

### Portals → Vercel
1. Import repo into Vercel
2. Set **Root Directory** to `student-portal/` (repeat for each portal)
3. Set `VITE_API_URL` to your Render backend URL
4. Deploy

## 15 Roles
1. Super Administrator  
2. University Administrator  
3. Vice Chancellor / Rector  
4. Dean  
5. Head of Department (HOD)  
6. Academic Registrar  
7. Lecturer  
8. Student  
9. Accountant  
10. Finance Manager  
11. Librarian  
12. Hostel Manager  
13. Human Resources Manager  
14. Student Affairs Officer  
15. IT Support Officer  
