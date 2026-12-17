import bcrypt from 'bcryptjs';
import pool from './config/database';
import { ROLES } from './config/constants';
import dotenv from 'dotenv';

dotenv.config();

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10);

// ── Schema SQL (embedded — no file reading needed) ────────
const SCHEMA_SQL = `
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(60) UNIQUE NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  portal VARCHAR(20) NOT NULL CHECK (portal IN ('student','staff','admin','it')),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) UNIQUE NOT NULL,
  module VARCHAR(60) NOT NULL,
  action VARCHAR(60) NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role_id UUID REFERENCES roles(id),
  is_active BOOLEAN DEFAULT true,
  is_verified BOOLEAN DEFAULT false,
  last_login TIMESTAMPTZ,
  password_reset_token VARCHAR(255),
  password_reset_expires TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS campuses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(200) NOT NULL,
  code VARCHAR(20) UNIQUE NOT NULL,
  location TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS faculties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campus_id UUID REFERENCES campuses(id),
  name VARCHAR(200) NOT NULL,
  code VARCHAR(20) UNIQUE NOT NULL,
  dean_id UUID REFERENCES users(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  faculty_id UUID REFERENCES faculties(id),
  name VARCHAR(200) NOT NULL,
  code VARCHAR(20) UNIQUE NOT NULL,
  hod_id UUID REFERENCES users(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS programmes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  department_id UUID REFERENCES departments(id),
  name VARCHAR(200) NOT NULL,
  code VARCHAR(20) UNIQUE NOT NULL,
  degree_type VARCHAR(50) NOT NULL,
  duration_years INTEGER NOT NULL DEFAULT 3,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS academic_years (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS semesters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  academic_year_id UUID REFERENCES academic_years(id),
  name VARCHAR(50) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS staff_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  staff_id VARCHAR(50) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  other_names VARCHAR(100),
  gender VARCHAR(10),
  date_of_birth DATE,
  phone VARCHAR(20),
  department_id UUID REFERENCES departments(id),
  faculty_id UUID REFERENCES faculties(id),
  employment_type VARCHAR(50),
  employment_date DATE,
  qualification TEXT,
  specialization TEXT,
  profile_photo_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  registration_number VARCHAR(50) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  other_names VARCHAR(100),
  gender VARCHAR(10),
  date_of_birth DATE,
  phone VARCHAR(20),
  programme_id UUID REFERENCES programmes(id),
  department_id UUID REFERENCES departments(id),
  faculty_id UUID REFERENCES faculties(id),
  year_of_study INTEGER DEFAULT 1,
  admission_date DATE,
  graduation_date DATE,
  student_status VARCHAR(30) DEFAULT 'active',
  rfid_card_uid VARCHAR(100) UNIQUE,
  rfid_card_active BOOLEAN DEFAULT false,
  profile_photo_url TEXT,
  guardian_name VARCHAR(200),
  guardian_phone VARCHAR(20),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(20) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  credit_units INTEGER NOT NULL DEFAULT 3,
  department_id UUID REFERENCES departments(id),
  programme_id UUID REFERENCES programmes(id),
  semester_id UUID REFERENCES semesters(id),
  academic_year_id UUID REFERENCES academic_years(id),
  year_of_study INTEGER DEFAULT 1,
  status VARCHAR(20) DEFAULT 'active',
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS course_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  lecturer_id UUID REFERENCES users(id),
  assigned_by UUID REFERENCES users(id),
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS course_enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES users(id),
  course_id UUID REFERENCES courses(id),
  enrolled_by UUID REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'active',
  request_id UUID,
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, course_id)
);

CREATE TABLE IF NOT EXISTS attendance_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID REFERENCES courses(id),
  lecturer_id UUID REFERENCES users(id),
  session_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  topic VARCHAR(300),
  status VARCHAR(20) DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES attendance_sessions(id) ON DELETE CASCADE,
  student_id UUID REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'absent',
  scan_method VARCHAR(20) DEFAULT 'manual',
  scan_timestamp TIMESTAMPTZ,
  correction_reason TEXT,
  corrected_by UUID REFERENCES users(id),
  corrected_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, student_id)
);

CREATE TABLE IF NOT EXISTS assessment_components (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  component_type VARCHAR(50) NOT NULL,
  max_marks DECIMAL(6,2) NOT NULL,
  weight_percent DECIMAL(5,2) NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS marks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES users(id),
  course_id UUID REFERENCES courses(id),
  component_id UUID REFERENCES assessment_components(id),
  marks_obtained DECIMAL(6,2),
  remarks TEXT,
  entered_by UUID REFERENCES users(id),
  entered_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, component_id)
);

CREATE TABLE IF NOT EXISTS grade_sheets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID REFERENCES courses(id),
  lecturer_id UUID REFERENCES users(id),
  semester_id UUID REFERENCES semesters(id),
  academic_year_id UUID REFERENCES academic_years(id),
  status VARCHAR(20) DEFAULT 'draft',
  submitted_at TIMESTAMPTZ,
  hod_reviewed_by UUID REFERENCES users(id),
  hod_reviewed_at TIMESTAMPTZ,
  hod_comments TEXT,
  published_by UUID REFERENCES users(id),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS fee_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(200) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  academic_year_id UUID REFERENCES academic_years(id),
  programme_id UUID REFERENCES programmes(id),
  year_of_study INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  student_id UUID REFERENCES users(id),
  fee_category_id UUID REFERENCES fee_categories(id),
  academic_year_id UUID REFERENCES academic_years(id),
  semester_id UUID REFERENCES semesters(id),
  amount DECIMAL(12,2) NOT NULL,
  amount_paid DECIMAL(12,2) DEFAULT 0,
  status VARCHAR(20) DEFAULT 'pending',
  due_date DATE,
  generated_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  payment_reference VARCHAR(100) UNIQUE NOT NULL,
  invoice_id UUID REFERENCES invoices(id),
  student_id UUID REFERENCES users(id),
  amount DECIMAL(12,2) NOT NULL,
  payment_method VARCHAR(50) NOT NULL,
  payment_channel VARCHAR(100),
  transaction_id VARCHAR(200),
  payment_date TIMESTAMPTZ NOT NULL,
  verified_by UUID REFERENCES users(id),
  verified_at TIMESTAMPTZ,
  status VARCHAR(20) DEFAULT 'pending',
  receipt_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reference_number VARCHAR(50) UNIQUE NOT NULL,
  student_id UUID REFERENCES users(id),
  request_type VARCHAR(100) NOT NULL,
  subject VARCHAR(300) NOT NULL,
  description TEXT,
  supporting_document_url TEXT,
  assigned_to UUID REFERENCES users(id),
  assigned_office VARCHAR(100),
  status VARCHAR(30) DEFAULT 'pending',
  response TEXT,
  responded_by UUID REFERENCES users(id),
  responded_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS request_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID REFERENCES requests(id) ON DELETE CASCADE,
  status VARCHAR(30) NOT NULL,
  note TEXT,
  changed_by UUID REFERENCES users(id),
  changed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(300) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  module VARCHAR(50),
  reference_id UUID,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  module VARCHAR(60) NOT NULL,
  record_id UUID,
  old_value JSONB,
  new_value JSONB,
  ip_address VARCHAR(50),
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_student_profiles_reg_no ON student_profiles(registration_number);
CREATE INDEX IF NOT EXISTS idx_courses_code ON courses(code);
CREATE INDEX IF NOT EXISTS idx_course_enrollments_student ON course_enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_records_session ON attendance_records(session_id);
CREATE INDEX IF NOT EXISTS idx_marks_student_course ON marks(student_id, course_id);
CREATE INDEX IF NOT EXISTS idx_invoices_student ON invoices(student_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);

CREATE TABLE IF NOT EXISTS password_reset_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  username VARCHAR(100) NOT NULL,
  email VARCHAR(255),
  full_name VARCHAR(200),
  reason TEXT,
  portal VARCHAR(20),
  status VARCHAR(20) DEFAULT 'pending',
  processed_by UUID REFERENCES users(id),
  processed_at TIMESTAMPTZ,
  temp_password_hint TEXT,
  it_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_user ON password_reset_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_password_reset_status ON password_reset_requests(status);

CREATE TABLE IF NOT EXISTS admission_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  application_number VARCHAR(30) UNIQUE NOT NULL,
  -- Personal info
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  date_of_birth DATE,
  gender VARCHAR(10),
  nationality VARCHAR(100),
  marital_status VARCHAR(30),
  place_of_birth TEXT,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(30),
  emergency_phone VARCHAR(30),
  disabilities TEXT,
  id_passport_no VARCHAR(50),
  father_name VARCHAR(200),
  mother_name VARCHAR(200),
  country_of_residence VARCHAR(100),
  residence_place TEXT,
  -- Academic background
  institution_name VARCHAR(300),
  year_of_passing VARCHAR(10),
  combination TEXT,
  principal_passes VARCHAR(20),
  degree_cert_number VARCHAR(100),
  obtained_country VARCHAR(100),
  -- Programme requested
  admission_level VARCHAR(50),
  faculty VARCHAR(200),
  programme VARCHAR(200),
  department VARCHAR(200),
  time_study VARCHAR(50),
  how_known VARCHAR(200),
  -- Status
  status VARCHAR(30) DEFAULT 'pending',
  status_message TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admission_app_number ON admission_applications(application_number);
CREATE INDEX IF NOT EXISTS idx_admission_status ON admission_applications(status);
CREATE INDEX IF NOT EXISTS idx_admission_email ON admission_applications(email);
`;

// ── Run migrations ─────────────────────────────────────────
async function runMigrations() {
  const client = await pool.connect();
  try {
    console.log('[startup] Running migrations...');
    await client.query(SCHEMA_SQL);
    console.log('[startup] ✅ Migrations done.');
  } catch (err) {
    console.error('[startup] Migration error:', err);
    throw err;
  } finally {
    client.release();
  }
}

// ── Seed roles and default users ───────────────────────────
async function runSeed() {
  const client = await pool.connect();
  try {
    console.log('[startup] Seeding roles and users...');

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
         VALUES ($1, $2, $3) ON CONFLICT (name) DO NOTHING`,
        [role.name, role.display, role.portal]
      );
    }

    const { rows: roles } = await client.query('SELECT id, name FROM roles');
    const roleMap: Record<string, string> = {};
    roles.forEach((r: { id: string; name: string }) => { roleMap[r.name] = r.id; });

    // Super admin
    const adminHash = await bcrypt.hash('Admin@12345', SALT_ROUNDS);
    await client.query(
      `INSERT INTO users (username, email, password_hash, role_id, is_active, is_verified)
       VALUES ($1,$2,$3,$4,true,true) ON CONFLICT (username) DO NOTHING`,
      ['superadmin', 'superadmin@umis.edu', adminHash, roleMap[ROLES.SUPER_ADMIN]]
    );

    // Demo student
    const studentHash = await bcrypt.hash('Student@123', SALT_ROUNDS);
    const { rows: sr } = await client.query(
      `INSERT INTO users (username, email, password_hash, role_id, is_active, is_verified)
       VALUES ($1,$2,$3,$4,true,true) ON CONFLICT (username) DO NOTHING RETURNING id`,
      ['28067/2024', 'cornelius@student.umis.edu', studentHash, roleMap[ROLES.STUDENT]]
    );
    if (sr.length > 0) {
      await client.query(
        `INSERT INTO student_profiles (user_id, registration_number, first_name, last_name, year_of_study, admission_date)
         VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (user_id) DO NOTHING`,
        [sr[0].id, '28067/2024', 'Cornelius', 'Chon', 1, new Date()]
      );
    }

    // Lecturer
    const lecturerHash = await bcrypt.hash('Lecturer@123', SALT_ROUNDS);
    await client.query(
      `INSERT INTO users (username, email, password_hash, role_id, is_active, is_verified)
       VALUES ($1,$2,$3,$4,true,true) ON CONFLICT (username) DO NOTHING`,
      ['lecturer01', 'lecturer@staff.umis.edu', lecturerHash, roleMap[ROLES.LECTURER]]
    );

    // IT support
    const itHash = await bcrypt.hash('ITSupport@123', SALT_ROUNDS);
    await client.query(
      `INSERT INTO users (username, email, password_hash, role_id, is_active, is_verified)
       VALUES ($1,$2,$3,$4,true,true) ON CONFLICT (username) DO NOTHING`,
      ['itsupport', 'it@umis.edu', itHash, roleMap[ROLES.IT_SUPPORT]]
    );

    // Academic year
    await client.query(
      `INSERT INTO academic_years (name, start_date, end_date, is_current)
       VALUES ('2024/2025','2024-09-01','2025-07-31',true) ON CONFLICT DO NOTHING`
    );

    console.log('[startup] ✅ Seed done.');
    console.log('[startup] Accounts: superadmin/Admin@12345 | 28067/2024/Student@123 | lecturer01/Lecturer@123 | itsupport/ITSupport@123');
  } catch (err) {
    console.error('[startup] Seed error (non-fatal):', err);
    // Non-fatal — don't crash the server over seed issues
  } finally {
    client.release();
  }
}

export async function runStartup() {
  await runMigrations();
  await runSeed();
}
