import bcrypt from 'bcryptjs';
import pool from '../config/database';
import { ROLES } from '../config/constants';
import dotenv from 'dotenv';

dotenv.config();

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12');

async function seed() {
  const client = await pool.connect();
  try {
    console.log('Seeding database...');

    // Seed roles
    const rolesData = [
      { name: ROLES.SUPER_ADMIN,       display: 'Super Administrator',       portal: 'admin' },
      { name: ROLES.UNIVERSITY_ADMIN,  display: 'University Administrator',  portal: 'admin' },
      { name: ROLES.VICE_CHANCELLOR,   display: 'Vice Chancellor / Rector',  portal: 'admin' },
      { name: ROLES.DEAN,              display: 'Dean',                      portal: 'staff' },
      { name: ROLES.HOD,               display: 'Head of Department',        portal: 'staff' },
      { name: ROLES.REGISTRAR,         display: 'Academic Registrar',        portal: 'staff' },
      { name: ROLES.LECTURER,          display: 'Lecturer',                  portal: 'staff' },
      { name: ROLES.STUDENT,           display: 'Student',                   portal: 'student' },
      { name: ROLES.ACCOUNTANT,        display: 'Accountant',                portal: 'staff' },
      { name: ROLES.FINANCE_MANAGER,   display: 'Finance Manager',           portal: 'staff' },
      { name: ROLES.LIBRARIAN,         display: 'Librarian',                 portal: 'staff' },
      { name: ROLES.HOSTEL_MANAGER,    display: 'Hostel Manager',            portal: 'staff' },
      { name: ROLES.HR_MANAGER,        display: 'HR Manager',                portal: 'staff' },
      { name: ROLES.STUDENT_AFFAIRS,   display: 'Student Affairs Officer',   portal: 'staff' },
      { name: ROLES.IT_SUPPORT,        display: 'IT Support Officer',        portal: 'it' },
    ];

    for (const role of rolesData) {
      await client.query(
        `INSERT INTO roles (name, display_name, portal)
         VALUES ($1, $2, $3)
         ON CONFLICT (name) DO NOTHING`,
        [role.name, role.display, role.portal]
      );
    }
    console.log('  ✓ Roles seeded');

    // Get role IDs
    const { rows: roles } = await client.query('SELECT id, name FROM roles');
    const roleMap: Record<string, string> = {};
    roles.forEach((r) => (roleMap[r.name] = r.id));

    // Seed campus
    await client.query(
      `INSERT INTO campuses (name, code, location)
       VALUES ('Main Campus', 'MC', 'University Road, City')
       ON CONFLICT (code) DO NOTHING`
    );
    const { rows: campuses } = await client.query('SELECT id FROM campuses WHERE code = $1', ['MC']);
    const campusId = campuses[0]?.id;

    // Create super admin user
    const superAdminHash = await bcrypt.hash('Admin@12345', SALT_ROUNDS);
    await client.query(
      `INSERT INTO users (username, email, password_hash, role_id, is_active, is_verified)
       VALUES ($1, $2, $3, $4, true, true)
       ON CONFLICT (username) DO NOTHING`,
      ['superadmin', 'superadmin@umis.edu', superAdminHash, roleMap[ROLES.SUPER_ADMIN]]
    );
    console.log('  ✓ Super admin created (username: superadmin, password: Admin@12345)');

    // Seed demo student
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
        `INSERT INTO student_profiles 
           (user_id, registration_number, first_name, last_name, year_of_study, admission_date)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (user_id) DO NOTHING`,
        [studentRows[0].id, '28067/2024', 'Cornelius', 'Chon', 1, new Date()]
      );
    }
    console.log('  ✓ Demo student created (username: 28067/2024, password: Student@123)');

    // Seed demo lecturer
    const lecturerHash = await bcrypt.hash('Lecturer@123', SALT_ROUNDS);
    await client.query(
      `INSERT INTO users (username, email, password_hash, role_id, is_active, is_verified)
       VALUES ($1, $2, $3, $4, true, true)
       ON CONFLICT (username) DO NOTHING`,
      ['lecturer01', 'lecturer@staff.umis.edu', lecturerHash, roleMap[ROLES.LECTURER]]
    );
    console.log('  ✓ Demo lecturer created (username: lecturer01, password: Lecturer@123)');

    // Seed IT support
    const itHash = await bcrypt.hash('ITSupport@123', SALT_ROUNDS);
    await client.query(
      `INSERT INTO users (username, email, password_hash, role_id, is_active, is_verified)
       VALUES ($1, $2, $3, $4, true, true)
       ON CONFLICT (username) DO NOTHING`,
      ['itsupport', 'it@umis.edu', itHash, roleMap[ROLES.IT_SUPPORT]]
    );
    console.log('  ✓ Demo IT support created (username: itsupport, password: ITSupport@123)');

    // Seed academic year
    await client.query(
      `INSERT INTO academic_years (name, start_date, end_date, is_current)
       VALUES ('2024/2025', '2024-09-01', '2025-07-31', true)
       ON CONFLICT DO NOTHING`
    );

    console.log('\n✅ Seeding completed.');
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
