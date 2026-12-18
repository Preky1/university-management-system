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
    console.log('[startup] Seeding database with demo data...');

    // ── 1. ROLES ──────────────────────────────────────────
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
        `INSERT INTO roles (name, display_name, portal) VALUES ($1,$2,$3) ON CONFLICT (name) DO NOTHING`,
        [role.name, role.display, role.portal]
      );
    }
    const { rows: roles } = await client.query('SELECT id, name FROM roles');
    const roleMap: Record<string, string> = {};
    roles.forEach((r: { id: string; name: string }) => { roleMap[r.name] = r.id; });

    // ── 2. USERS ──────────────────────────────────────────
    const adminHash    = await bcrypt.hash('Admin@12345',    SALT_ROUNDS);
    const studentHash  = await bcrypt.hash('Student@123',    SALT_ROUNDS);
    const lecturerHash = await bcrypt.hash('Lecturer@123',   SALT_ROUNDS);
    const itHash       = await bcrypt.hash('ITSupport@123',  SALT_ROUNDS);
    const hodHash      = await bcrypt.hash('HOD@12345',      SALT_ROUNDS);

    await client.query(
      `INSERT INTO users (username,email,password_hash,role_id,is_active,is_verified)
       VALUES ($1,$2,$3,$4,true,true) ON CONFLICT (username) DO NOTHING`,
      ['superadmin','superadmin@umis.edu',adminHash,roleMap[ROLES.SUPER_ADMIN]]
    );

    const { rows: sr } = await client.query(
      `INSERT INTO users (username,email,password_hash,role_id,is_active,is_verified)
       VALUES ($1,$2,$3,$4,true,true) ON CONFLICT (username) DO NOTHING RETURNING id`,
      ['28067/2024','cornelius.chon@student.umis.edu',studentHash,roleMap[ROLES.STUDENT]]
    );

    const { rows: lr } = await client.query(
      `INSERT INTO users (username,email,password_hash,role_id,is_active,is_verified)
       VALUES ($1,$2,$3,$4,true,true) ON CONFLICT (username) DO NOTHING RETURNING id`,
      ['lecturer01','marceline.uwireg@staff.umis.edu',lecturerHash,roleMap[ROLES.LECTURER]]
    );

    const { rows: hr } = await client.query(
      `INSERT INTO users (username,email,password_hash,role_id,is_active,is_verified)
       VALUES ($1,$2,$3,$4,true,true) ON CONFLICT (username) DO NOTHING RETURNING id`,
      ['hod.cis','hod.cis@staff.umis.edu',hodHash,roleMap[ROLES.HOD]]
    );

    await client.query(
      `INSERT INTO users (username,email,password_hash,role_id,is_active,is_verified)
       VALUES ($1,$2,$3,$4,true,true) ON CONFLICT (username) DO NOTHING`,
      ['itsupport','it@umis.edu',itHash,roleMap[ROLES.IT_SUPPORT]]
    );

    // Always resolve IDs — look up if INSERT returned nothing (user already existed)
    const studentId  = sr[0]?.id  || (await client.query(`SELECT id FROM users WHERE username='28067/2024'`)).rows[0]?.id;
    const lecturerId = lr[0]?.id  || (await client.query(`SELECT id FROM users WHERE username='lecturer01'`)).rows[0]?.id;
    const hodId      = hr[0]?.id  || (await client.query(`SELECT id FROM users WHERE username='hod.cis'`)).rows[0]?.id;

    // ── 3. CAMPUS + FACULTY + DEPARTMENT ─────────────────
    const { rows: campusRows } = await client.query(
      `INSERT INTO campuses (name,code,location) VALUES ($1,$2,$3)
       ON CONFLICT (code) DO NOTHING RETURNING id`,
      ['Main Campus','MC','University Road, City']
    );
    const campusId = campusRows[0]?.id || (await client.query(`SELECT id FROM campuses WHERE code='MC'`)).rows[0]?.id;

    const { rows: facRows } = await client.query(
      `INSERT INTO faculties (campus_id,name,code) VALUES ($1,$2,$3)
       ON CONFLICT (code) DO NOTHING RETURNING id`,
      [campusId,'Faculty of Computing & Information Sciences','FCIS']
    );
    const facultyId = facRows[0]?.id || (await client.query(`SELECT id FROM faculties WHERE code='FCIS'`)).rows[0]?.id;

    const { rows: deptRows } = await client.query(
      `INSERT INTO departments (faculty_id,name,code) VALUES ($1,$2,$3)
       ON CONFLICT (code) DO NOTHING RETURNING id`,
      [facultyId,'Department of Computer Science','DCS']
    );
    const deptId = deptRows[0]?.id || (await client.query(`SELECT id FROM departments WHERE code='DCS'`)).rows[0]?.id;

    // ── 4. PROGRAMME ──────────────────────────────────────
    const { rows: progRows } = await client.query(
      `INSERT INTO programmes (department_id,name,code,degree_type,duration_years)
       VALUES ($1,$2,$3,$4,$5) ON CONFLICT (code) DO NOTHING RETURNING id`,
      [deptId,'Bachelor of Science in Software Engineering','BSSE','Degree',3]
    );
    const programmeId = progRows[0]?.id || (await client.query(`SELECT id FROM programmes WHERE code='BSSE'`)).rows[0]?.id;

    // ── 5. ACADEMIC YEAR + SEMESTER ───────────────────────
    const { rows: ayRows } = await client.query(
      `INSERT INTO academic_years (name,start_date,end_date,is_current)
       VALUES ($1,$2,$3,true) ON CONFLICT DO NOTHING RETURNING id`,
      ['2024/2025','2024-09-01','2025-07-31']
    );
    const ayId = ayRows[0]?.id || (await client.query(`SELECT id FROM academic_years WHERE name='2024/2025'`)).rows[0]?.id;

    const { rows: semRows } = await client.query(
      `INSERT INTO semesters (academic_year_id,name,start_date,end_date,is_current)
       VALUES ($1,$2,$3,$4,true) ON CONFLICT DO NOTHING RETURNING id`,
      [ayId,'Semester 1','2024-09-01','2025-01-31']
    );
    const semId = semRows[0]?.id || (await client.query(`SELECT id FROM semesters WHERE name='Semester 1' AND academic_year_id=$1`,[ayId])).rows[0]?.id;

    // ── 6. STAFF PROFILES ─────────────────────────────────
    if (lecturerId) {
      await client.query(
        `INSERT INTO staff_profiles (user_id,staff_id,first_name,last_name,department_id,faculty_id,employment_type,specialization)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (user_id) DO UPDATE SET
           first_name=EXCLUDED.first_name, last_name=EXCLUDED.last_name,
           department_id=EXCLUDED.department_id, faculty_id=EXCLUDED.faculty_id,
           specialization=EXCLUDED.specialization`,
        [lecturerId,'STAFF-001','Marceline','Uwiragiye',deptId,facultyId,'Full-time','Software Engineering']
      );
    }
    if (hodId) {
      await client.query(
        `INSERT INTO staff_profiles (user_id,staff_id,first_name,last_name,department_id,faculty_id,employment_type,specialization)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (user_id) DO UPDATE SET
           first_name=EXCLUDED.first_name, last_name=EXCLUDED.last_name,
           department_id=EXCLUDED.department_id, faculty_id=EXCLUDED.faculty_id`,
        [hodId,'STAFF-002','Robert','Kabera',deptId,facultyId,'Full-time','Database Systems']
      );
      await client.query(`UPDATE departments SET hod_id=$1 WHERE id=$2`,[hodId,deptId]);
    }

    // ── 7. STUDENT PROFILE ────────────────────────────────
    if (studentId) {
      await client.query(
        `INSERT INTO student_profiles
           (user_id,registration_number,first_name,last_name,gender,phone,
            programme_id,department_id,faculty_id,year_of_study,admission_date,student_status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
         ON CONFLICT (user_id) DO UPDATE SET
           first_name     = EXCLUDED.first_name,
           last_name      = EXCLUDED.last_name,
           gender         = EXCLUDED.gender,
           phone          = EXCLUDED.phone,
           programme_id   = EXCLUDED.programme_id,
           department_id  = EXCLUDED.department_id,
           faculty_id     = EXCLUDED.faculty_id,
           year_of_study  = EXCLUDED.year_of_study,
           admission_date = EXCLUDED.admission_date,
           student_status = EXCLUDED.student_status`,
        [studentId,'28067/2024','Cornelius','Chon','Male','+250788123456',
         programmeId,deptId,facultyId,1,'2024-09-01','active']
      );
    }

    if (!studentId || !lecturerId) {
      console.log('[startup] ⚠️  Could not resolve student or lecturer ID — skipping demo data');
      return;
    }
    }

    // ── 8. COURSES (6 courses for Semester 1) ────────────
    const coursesData = [
      { code:'BCS101410', title:'Business Communication Skills',       credits:3, desc:'Develop professional communication skills for business contexts.' },
      { code:'SE201',     title:'Database Administration',             credits:4, desc:'Design, implement and manage relational database systems.' },
      { code:'SE202',     title:'Software Engineering Principles',     credits:4, desc:'Core principles of software design, development and testing.' },
      { code:'CS301',     title:'Data Structures & Algorithms',        credits:3, desc:'Fundamental data structures and algorithm analysis.' },
      { code:'CS401',     title:'Computer Networks',                   credits:3, desc:'Network architectures, protocols and internet technologies.' },
      { code:'SE301',     title:'Web Application Development',         credits:4, desc:'Full-stack web development using modern frameworks.' },
    ];

    const courseIds: Record<string, string> = {};
    for (const c of coursesData) {
      const { rows: cr } = await client.query(
        `INSERT INTO courses (code,title,description,credit_units,department_id,programme_id,
          semester_id,academic_year_id,year_of_study,status,created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'active',$10)
         ON CONFLICT (code) DO NOTHING RETURNING id`,
        [c.code,c.title,c.desc,c.credits,deptId,programmeId,semId,ayId,1,lecturerId]
      );
      if (cr.length > 0) courseIds[c.code] = cr[0].id;
      else {
        const ex = await client.query(`SELECT id FROM courses WHERE code=$1`,[c.code]);
        if (ex.rows[0]) courseIds[c.code] = ex.rows[0].id;
      }
    }

    // ── 9. ASSIGN LECTURER TO ALL COURSES ────────────────
    for (const cid of Object.values(courseIds)) {
      await client.query(
        `INSERT INTO course_assignments (course_id,lecturer_id,assigned_by)
         VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`,
        [cid, lecturerId, hodId || lecturerId]
      );
    }

    // ── 10. ENROLL STUDENT IN ALL 6 COURSES ──────────────
    // Use different enrolled_at times so "recently accessed" shows BCS101410 first
    const enrollTimes = [
      'NOW()',                           // BCS101410 — most recent
      'NOW() - interval \'2 hours\'',
      'NOW() - interval \'1 day\'',
      'NOW() - interval \'2 days\'',
      'NOW() - interval \'3 days\'',
      'NOW() - interval \'5 days\'',
    ];
    let enrollIdx = 0;
    for (const cid of Object.values(courseIds)) {
      const t = enrollTimes[enrollIdx++] || 'NOW()';
      await client.query(
        `INSERT INTO course_enrollments (student_id,course_id,enrolled_by,status,enrolled_at)
         VALUES ($1,$2,$3,'active',${t}) ON CONFLICT (student_id,course_id) DO UPDATE SET enrolled_at=${t}`,
        [studentId, cid, hodId || lecturerId]
      );
    }

    // ── 11. ASSESSMENT COMPONENTS per course ─────────────
    const componentsByCode: Record<string, {name:string;type:string;max:number;weight:number;order:number}[]> = {
      'BCS101410': [
        {name:'Individual Assignment',    type:'assignment',  max:10, weight:10, order:1},
        {name:'Group Assignment',         type:'assignment',  max:10, weight:10, order:2},
        {name:'Online Quiz',              type:'quiz',        max:10, weight:10, order:3},
        {name:'Mid-term Exam',            type:'midterm',     max:30, weight:30, order:4},
        {name:'Final Exam',               type:'final',       max:40, weight:40, order:5},
      ],
    };
    // Same structure for all other courses
    for (const code of Object.keys(courseIds)) {
      if (!componentsByCode[code]) {
        componentsByCode[code] = [
          {name:'Individual Assignment', type:'assignment', max:10, weight:10, order:1},
          {name:'Group Assignment',      type:'assignment', max:10, weight:10, order:2},
          {name:'Online Quiz',           type:'quiz',       max:10, weight:10, order:3},
          {name:'Mid-term Exam',         type:'midterm',    max:30, weight:30, order:4},
          {name:'Final Exam',            type:'final',      max:40, weight:40, order:5},
        ];
      }
    }

    const compIds: Record<string, Record<string, string>> = {};
    for (const [code, comps] of Object.entries(componentsByCode)) {
      const cid = courseIds[code];
      if (!cid) continue;
      compIds[code] = {};
      for (const comp of comps) {
        const existing = await client.query(
          `SELECT id FROM assessment_components WHERE course_id=$1 AND name=$2`,[cid,comp.name]
        );
        if (existing.rows.length > 0) {
          compIds[code][comp.name] = existing.rows[0].id;
        } else {
          const { rows: cr } = await client.query(
            `INSERT INTO assessment_components (course_id,name,component_type,max_marks,weight_percent,sort_order)
             VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
            [cid,comp.name,comp.type,comp.max,comp.weight,comp.order]
          );
          compIds[code][comp.name] = cr[0].id;
        }
      }
    }

    // ── 12. MARKS for the demo student ───────────────────
    const marksData: Record<string, Record<string, number>> = {
      'BCS101410': { 'Individual Assignment':8.5, 'Group Assignment':9.5, 'Online Quiz':9.0, 'Mid-term Exam':25.5, 'Final Exam':36.0 },
      'SE201':     { 'Individual Assignment':7.0, 'Group Assignment':8.5, 'Online Quiz':8.0, 'Mid-term Exam':22.0, 'Final Exam':34.0 },
      'SE202':     { 'Individual Assignment':9.0, 'Group Assignment':9.0, 'Online Quiz':8.5, 'Mid-term Exam':27.0, 'Final Exam':37.5 },
      'CS301':     { 'Individual Assignment':8.0, 'Group Assignment':7.5, 'Online Quiz':7.0, 'Mid-term Exam':24.0, 'Final Exam':33.0 },
      'CS401':     { 'Individual Assignment':6.5, 'Group Assignment':7.0, 'Online Quiz':7.5, 'Mid-term Exam':20.0, 'Final Exam':31.0 },
      'SE301':     { 'Individual Assignment':9.5, 'Group Assignment':9.0, 'Online Quiz':9.0, 'Mid-term Exam':28.0, 'Final Exam':38.0 },
    };

    for (const [code, marks] of Object.entries(marksData)) {
      const cid = courseIds[code];
      if (!cid || !compIds[code]) continue;
      for (const [compName, marksObtained] of Object.entries(marks)) {
        const compId = compIds[code][compName];
        if (!compId) continue;
        await client.query(
          `INSERT INTO marks (student_id,course_id,component_id,marks_obtained,entered_by)
           VALUES ($1,$2,$3,$4,$5)
           ON CONFLICT (student_id,component_id) DO UPDATE SET marks_obtained=$4, entered_by=$5`,
          [studentId,cid,compId,marksObtained,lecturerId]
        );
      }
    }

    // ── 13. GRADE SHEETS (published so student can see marks) ──
    for (const [, cid] of Object.entries(courseIds)) {
      await client.query(
        `INSERT INTO grade_sheets (course_id,lecturer_id,semester_id,academic_year_id,
           status,submitted_at,hod_reviewed_by,hod_reviewed_at,published_by,published_at)
         VALUES ($1,$2,$3,$4,'published',NOW(),$5,NOW(),$5,NOW())
         ON CONFLICT DO NOTHING`,
        [cid, lecturerId, semId, ayId, hodId || lecturerId]
      );
    }

    // ── 14. ATTENDANCE SESSIONS + RECORDS ────────────────
    const sessionDates = [
      '2024-09-10','2024-09-17','2024-09-24',
      '2024-10-01','2024-10-08','2024-10-15',
      '2024-10-22','2024-10-29','2024-11-05',
      '2024-11-12',
    ];
    // Attendance statuses per session (10 sessions, mostly present)
    const attendancePattern = ['present','present','present','present','present','present','late','present','absent','present'];

    for (const [code, cid] of Object.entries(courseIds)) {
      for (let i = 0; i < sessionDates.length; i++) {
        const { rows: sesRows } = await client.query(
          `INSERT INTO attendance_sessions (course_id,lecturer_id,session_date,start_time,end_time,topic,status)
           VALUES ($1,$2,$3,$4,$5,$6,'closed') ON CONFLICT DO NOTHING RETURNING id`,
          [cid,lecturerId,sessionDates[i],'08:00','10:00',`Lecture ${i+1} — ${code}`]
        );
        const sessionId = sesRows[0]?.id;
        if (sessionId) {
          const status = attendancePattern[i] || 'present';
          await client.query(
            `INSERT INTO attendance_records (session_id,student_id,status,scan_method,scan_timestamp)
             VALUES ($1,$2,$3,'manual',NOW()) ON CONFLICT (session_id,student_id) DO NOTHING`,
            [sessionId, studentId, status]
          );
        }
      }
    }

    // ── 15. INVOICES ──────────────────────────────────────
    const { rows: inv1 } = await client.query(
      `INSERT INTO invoices (invoice_number,student_id,academic_year_id,semester_id,
         amount,amount_paid,status,due_date,generated_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (invoice_number) DO NOTHING RETURNING id`,
      ['INV-2024-001001',studentId,ayId,semId,450000,450000,'paid','2024-10-15',lecturerId]
    );

    const { rows: inv2 } = await client.query(
      `INSERT INTO invoices (invoice_number,student_id,academic_year_id,semester_id,
         amount,amount_paid,status,due_date,generated_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (invoice_number) DO NOTHING RETURNING id`,
      ['INV-2024-001002',studentId,ayId,semId,450000,200000,'partial','2025-02-15',lecturerId]
    );

    const { rows: inv3 } = await client.query(
      `INSERT INTO invoices (invoice_number,student_id,academic_year_id,semester_id,
         amount,amount_paid,status,due_date,generated_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (invoice_number) DO NOTHING RETURNING id`,
      ['INV-2024-001003',studentId,ayId,semId,50000,0,'pending','2025-01-31',lecturerId]
    );

    // ── 16. PAYMENTS ──────────────────────────────────────
    if (inv1[0]?.id) {
      await client.query(
        `INSERT INTO payments (payment_reference,invoice_id,student_id,amount,
           payment_method,payment_channel,transaction_id,payment_date,status,verified_by,verified_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'verified',$9,NOW())
         ON CONFLICT (payment_reference) DO NOTHING`,
        ['PAY-2024-A001',inv1[0].id,studentId,450000,'bank','Stanbic Bank','TXN-STB-2024-7701','2024-10-10',lecturerId]
      );
    }

    if (inv2[0]?.id) {
      await client.query(
        `INSERT INTO payments (payment_reference,invoice_id,student_id,amount,
           payment_method,payment_channel,transaction_id,payment_date,status,verified_by,verified_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'verified',$9,NOW())
         ON CONFLICT (payment_reference) DO NOTHING`,
        ['PAY-2024-A002',inv2[0].id,studentId,200000,'mobile_money','MTN Mobile Money','TXN-MTN-2024-9902','2024-11-05',lecturerId]
      );
    }

    // ── 17. NOTIFICATIONS for student ─────────────────────
    if (studentId) {
      // Delete old demo notifications and re-insert fresh ones
      await client.query(
        `DELETE FROM notifications WHERE user_id=$1 AND module IN ('marks','finance','attendance')`,
        [studentId]
      );
      await client.query(
        `INSERT INTO notifications (user_id,title,message,type,module,is_read)
         VALUES ($1,$2,$3,'success','marks',false)`,
        [studentId,'Results Published','Your Semester 1 results have been published. Log in to view your marks.']
      );
      await client.query(
        `INSERT INTO notifications (user_id,title,message,type,module,is_read)
         VALUES ($1,$2,$3,'warning','finance',false)`,
        [studentId,'Outstanding Balance','You have an outstanding balance of 250,000. Please clear your fees before the deadline.']
      );
      await client.query(
        `INSERT INTO notifications (user_id,title,message,type,module,is_read)
         VALUES ($1,$2,$3,'info','attendance',false)`,
        [studentId,'Attendance Warning','Your attendance in CS401 (Computer Networks) is at 72%. Minimum required is 75%.']
      );
    }

    console.log('[startup] ✅ Demo seed complete.');
    console.log('[startup] ─────────────────────────────────────');
    console.log('[startup] Student:  28067/2024   / Student@123');
    console.log('[startup] Staff:    lecturer01   / Lecturer@123');
    console.log('[startup] HOD:      hod.cis      / HOD@12345');
    console.log('[startup] Admin:    superadmin   / Admin@12345');
    console.log('[startup] IT:       itsupport    / ITSupport@123');
    console.log('[startup] ─────────────────────────────────────');
  } catch (err) {
    console.error('[startup] Seed error (non-fatal):', err);
  } finally {
    client.release();
  }
}

export async function runStartup() {
  await runMigrations();
  await runSeed();
}
