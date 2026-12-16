export const ROLES = {
  SUPER_ADMIN: 'super_administrator',
  UNIVERSITY_ADMIN: 'university_administrator',
  VICE_CHANCELLOR: 'vice_chancellor',
  DEAN: 'dean',
  HOD: 'head_of_department',
  REGISTRAR: 'academic_registrar',
  LECTURER: 'lecturer',
  STUDENT: 'student',
  ACCOUNTANT: 'accountant',
  FINANCE_MANAGER: 'finance_manager',
  LIBRARIAN: 'librarian',
  HOSTEL_MANAGER: 'hostel_manager',
  HR_MANAGER: 'hr_manager',
  STUDENT_AFFAIRS: 'student_affairs_officer',
  IT_SUPPORT: 'it_support_officer',
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];

// Portal-to-role mapping (enforced on login)
export const PORTAL_ROLES: Record<string, Role[]> = {
  student: [ROLES.STUDENT],
  staff: [
    ROLES.LECTURER,
    ROLES.HOD,
    ROLES.DEAN,
    ROLES.REGISTRAR,
    ROLES.ACCOUNTANT,
    ROLES.FINANCE_MANAGER,
    ROLES.LIBRARIAN,
    ROLES.HOSTEL_MANAGER,
    ROLES.HR_MANAGER,
    ROLES.STUDENT_AFFAIRS,
  ],
  admin: [ROLES.SUPER_ADMIN, ROLES.UNIVERSITY_ADMIN, ROLES.VICE_CHANCELLOR],
  it: [ROLES.IT_SUPPORT],
};

export const REQUEST_STATUSES = ['pending', 'under_review', 'approved', 'rejected', 'returned', 'completed'] as const;
export type RequestStatus = typeof REQUEST_STATUSES[number];

export const ATTENDANCE_STATUSES = ['present', 'absent', 'late', 'excused'] as const;
export type AttendanceStatus = typeof ATTENDANCE_STATUSES[number];

export const GRADE_SHEET_STATUSES = ['draft', 'submitted', 'approved', 'returned', 'published'] as const;
export type GradeSheetStatus = typeof GRADE_SHEET_STATUSES[number];
