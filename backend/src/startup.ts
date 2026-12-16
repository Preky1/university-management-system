import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import pool from './config/database';
import { ROLES } from './config/constants';
import dotenv from 'dotenv';

dotenv.config();

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10);

// ── Run SQL migration ──────────────────────────────────────
async function runMigrations() {
  const client = await pool.connect();
  try {
    console.log('[startup] Running migrations...');
    const sqlPath = path.join(__dirname, 'database', 'migrations', '001_initial_schema.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    await client.query(sql);
    console.log('[startup] ✅ Migrations done.');
  } catch (err) {
    console.error('[startup] Migration error:', err);
    throw err;
  } finally {
    client.release();
  }
}

// ── Seed roles and default users ──────────────────────────
async function runSeed() {
  const client = await pool.connect();
  try {
    console.log('[startup] Running seed...');

    const rolesData = [
      { name: ROLES.SUPER_ADMIN,      display: 'Super Administrator',      portal: 'admin'   },
      { name: ROLES.UNIVERSITY_ADMIN, display: 'University Administrator', portal: 'admin'   },
      { name: ROLES.VICE_CHANCELLOR,  display: 'Vice Chancellor / Rector', portal: 'admin'   },
      { name: ROLES.DEAN,             display: 'Dean',                     portal: 'staff'   },
      { name: ROLES.HOD,              display: 'Head of Department',       portal: 'staff'   },
      { name: ROLES.REGISTRAR,        display: 'Academic Registrar',       portal: 'staff'   },
      { name: ROLES.LECTURER,         display: 'Lecturer',                 portal: 'staff'   },
      { name: ROLES.STUDENT,          display: 'Student',                  portal: 'student' },
      { name: ROLES.ACCOUNTANT,       display: 'Accountant',               portal: 'staff'   },
      { name: ROLES.FINANCE_MANAGER,  display: 'Finance Manager',          portal: 'staff'   },
      { name: ROLES.LIBRARIAN,        display: 'Librarian',                portal: 'staff'   },
      { name: ROLES.HOSTEL_MANAGER,   display: 'Hostel Manager',           portal: 'staff'   },
      { name: ROLES.HR_MANAGER,       display: 'HR Manager',               portal: 'staff'   },
      { name: ROLES.STUDENT_AFFAIRS,  display: 'Student Affairs Officer',  portal: 'staff'   },
      { name: ROLES.IT_SUPPORT,       display: 'IT Support Officer',       portal: 'it'      },
    ];

    for (const role of rolesData) {
      await client.query(
        `INSERT INTO roles (name, display_name, portal)
         VALUES ($1, $2, $3)
         ON CONFLICT (name) DO NOTHING`,
        [role.name, role.display, role.portal]
      );
    }

    // Get role IDs
    const { rows: roles } = await client.query('SELECT id, name FROM roles');
    const roleMap: Record<string, string> = {};
    roles.forEach((r: { id: string; name: string }) => { roleMap[r.name] = r.id; });

    // Super admin
    const adminHash = await bcrypt.hash('Admin@12345', SALT_ROUNDS);
    await client.query(
      `INSERT INTO users (username, email, password_hash, role_id, is_active, is_verified)
       VALUES ($1, $2, $3, $4, true, true)
       ON CONFLICT (username) DO NOTHING`,
      ['superadmin', 'superadmin@umis.edu', adminHash, roleMap[ROLES.SUPER_ADMIN]]
    );

    // Demo student
    const studentHash = await bcrypt.hash('Student@123', SALT_ROUNDS);
    const { rows: studentRows } = await client.query(
      `INSERT INTO users (username, email, password_hash, role_id, is_active, is_verified)
       VALUES ($1, $2, $3, $4, true, true)
       ON CONFLICT (username) DO NOTHING
       RETURNING id`,
      ['28067/2024', 'cornelius@student.umis.edu', studentHash, roleMap[ROLES.STUDENT]]
    );
    if (studentRows.length > 0) {
      await client.query(
        `INSERT INTO student_profiles (user_id, registration_number, first_name, last_name, year_of_study, admission_date)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (user_id) DO NOTHING`,
        [studentRows[0].id, '28067/2024', 'Cornelius', 'Chon', 1, new Date()]
      );
    }

    // Demo lecturer
    const lecturerHash = await bcrypt.hash('Lecturer@123', SALT_ROUNDS);
    await client.query(
      `INSERT INTO users (username, email, password_hash, role_id, is_active, is_verified)
       VALUES ($1, $2, $3, $4, true, true)
       ON CONFLICT (username) DO NOTHING`,
      ['lecturer01', 'lecturer@staff.umis.edu', lecturerHash, roleMap[ROLES.LECTURER]]
    );

    // IT support
    const itHash = await bcrypt.hash('ITSupport@123', SALT_ROUNDS);
    await client.query(
      `INSERT INTO users (username, email, password_hash, role_id, is_active, is_verified)
       VALUES ($1, $2, $3, $4, true, true)
       ON CONFLICT (username) DO NOTHING`,
      ['itsupport', 'it@umis.edu', itHash, roleMap[ROLES.IT_SUPPORT]]
    );

    // Academic year
    await client.query(
      `INSERT INTO academic_years (name, start_date, end_date, is_current)
       VALUES ('2024/2025', '2024-09-01', '2025-07-31', true)
       ON CONFLICT DO NOTHING`
    );

    console.log('[startup] ✅ Seed done.');
    console.log('[startup] Demo accounts ready:');
    console.log('  Admin:    superadmin   / Admin@12345');
    console.log('  Student:  28067/2024   / Student@123');
    console.log('  Lecturer: lecturer01   / Lecturer@123');
    console.log('  IT:       itsupport    / ITSupport@123');
  } catch (err) {
    console.error('[startup] Seed error:', err);
    // Don't throw — seed errors (like duplicate data) are non-fatal
  } finally {
    client.release();
  }
}

// ── Main export ───────────────────────────────────────────
export async function runStartup() {
  await runMigrations();
  await runSeed();
}
