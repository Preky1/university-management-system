// Shared TypeScript types used across portals and backend

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export type Portal = 'student' | 'staff' | 'admin' | 'it';

export type Role =
  | 'super_administrator'
  | 'university_administrator'
  | 'vice_chancellor'
  | 'dean'
  | 'head_of_department'
  | 'academic_registrar'
  | 'lecturer'
  | 'student'
  | 'accountant'
  | 'finance_manager'
  | 'librarian'
  | 'hostel_manager'
  | 'hr_manager'
  | 'student_affairs_officer'
  | 'it_support_officer';

export interface User {
  id: string;
  username: string;
  email?: string;
  role: Role;
  roleDisplay: string;
  portal: Portal;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export interface StudentProfile {
  id: string;
  userId: string;
  registrationNumber: string;
  firstName: string;
  lastName: string;
  otherNames?: string;
  gender?: string;
  dateOfBirth?: string;
  phone?: string;
  programmeId?: string;
  departmentId?: string;
  facultyId?: string;
  yearOfStudy: number;
  admissionDate?: string;
  studentStatus: 'active' | 'deferred' | 'graduated' | 'withdrawn';
  rfidCardUid?: string;
  rfidCardActive: boolean;
  profilePhotoUrl?: string;
}

export interface StaffProfile {
  id: string;
  userId: string;
  staffId: string;
  firstName: string;
  lastName: string;
  otherNames?: string;
  gender?: string;
  dateOfBirth?: string;
  phone?: string;
  departmentId?: string;
  facultyId?: string;
  employmentType?: string;
  employmentDate?: string;
  qualification?: string;
  specialization?: string;
  profilePhotoUrl?: string;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  description?: string;
  creditUnits: number;
  departmentId?: string;
  departmentName?: string;
  programmeId?: string;
  programmeName?: string;
  semesterId?: string;
  semesterName?: string;
  academicYearId?: string;
  academicYearName?: string;
  yearOfStudy: number;
  status: 'active' | 'inactive' | 'archived';
  enrollmentCount?: number;
}

export interface AttendanceSession {
  id: string;
  courseId: string;
  courseCode?: string;
  courseTitle?: string;
  lecturerId: string;
  sessionDate: string;
  startTime?: string;
  endTime?: string;
  topic?: string;
  status: 'open' | 'closed';
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  studentId: string;
  registrationNumber?: string;
  firstName?: string;
  lastName?: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  scanMethod: 'rfid' | 'nfc' | 'manual' | 'qr';
  scanTimestamp?: string;
  correctionReason?: string;
}

export interface Mark {
  id: string;
  studentId: string;
  courseId: string;
  componentId: string;
  marksObtained?: number;
  remarks?: string;
}

export interface AssessmentComponent {
  id: string;
  courseId: string;
  name: string;
  componentType: string;
  maxMarks: number;
  weightPercent: number;
  sortOrder: number;
}

export interface GradeSheet {
  id: string;
  courseId: string;
  lecturerId: string;
  semesterId?: string;
  academicYearId?: string;
  status: 'draft' | 'submitted' | 'approved' | 'returned' | 'published';
  submittedAt?: string;
  hodReviewedAt?: string;
  hodComments?: string;
  publishedAt?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  studentId: string;
  feeCategoryId: string;
  feeCategoryName?: string;
  academicYearId: string;
  academicYearName?: string;
  semesterId?: string;
  semesterName?: string;
  amount: number;
  amountPaid: number;
  balance: number;
  status: 'pending' | 'partial' | 'paid' | 'overdue' | 'cancelled';
  dueDate?: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  paymentReference: string;
  invoiceId: string;
  invoiceNumber?: string;
  studentId: string;
  amount: number;
  paymentMethod: 'bank' | 'mobile_money' | 'online' | 'cash';
  paymentChannel?: string;
  transactionId?: string;
  paymentDate: string;
  status: 'pending' | 'verified' | 'failed' | 'reversed';
}

export interface Request {
  id: string;
  referenceNumber: string;
  studentId: string;
  requestType: string;
  subject: string;
  description?: string;
  assignedOffice?: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'returned' | 'completed';
  response?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'urgent';
  module?: string;
  referenceId?: string;
  isRead: boolean;
  createdAt: string;
}
