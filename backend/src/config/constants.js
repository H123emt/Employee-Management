export const ROLES = {
  SUPER_ADMIN: 'Super Admin',
  HR_ADMIN: 'HR Admin',
  DEPARTMENT_MANAGER: 'Department Manager',
  EMPLOYEE: 'Employee',
};

export const ALL_ROLES = Object.values(ROLES);

export const EMPLOYMENT_STATUS = {
  ACTIVE: 'Active',
  PROBATION: 'Probation',
  ON_LEAVE: 'On Leave',
  RESIGNED: 'Resigned',
  TERMINATED: 'Terminated',
};

export const ATTENDANCE_STATUS = {
  PRESENT: 'Present',
  ABSENT: 'Absent',
  HALF_DAY: 'Half-Day',
  WFH: 'Work From Home',
};

export const LEAVE_TYPES = {
  CASUAL: 'Casual',
  SICK: 'Sick',
  EARNED: 'Earned',
};

export const LEAVE_STATUS = {
  PENDING: 'Pending',
  MANAGER_APPROVED: 'Manager Approved',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
};

export const PAYROLL_STATUS = {
  DRAFT: 'Draft',
  PROCESSED: 'Processed',
  PAID: 'Paid',
};

export const CANDIDATE_STATUS = {
  APPLIED: 'Applied',
  SCREENING: 'Screening',
  INTERVIEW: 'Interview',
  OFFERED: 'Offered',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
};

export const PERMISSIONS_CATALOG = [
  { key: 'dashboard.view', label: 'View Dashboard', module: 'Dashboard' },
  { key: 'profile.view', label: 'View My Profile', module: 'Profile' },
  { key: 'employees.view', label: 'View Employees', module: 'Employees' },
  { key: 'employees.create', label: 'Create Employees', module: 'Employees' },
  { key: 'employees.edit', label: 'Edit Employees & Passwords', module: 'Employees' },
  { key: 'employees.delete', label: 'Delete Employees', module: 'Employees' },
  { key: 'departments.view', label: 'View Departments', module: 'Departments' },
  { key: 'departments.manage', label: 'Manage Departments & Designations', module: 'Departments' },
  { key: 'attendance.view', label: 'View Attendance', module: 'Attendance' },
  { key: 'attendance.mark', label: 'Mark Manual Attendance', module: 'Attendance' },
  { key: 'leaves.view', label: 'View Leaves', module: 'Leaves' },
  { key: 'leaves.approve', label: 'Approve / Reject Leaves & Holidays', module: 'Leaves' },
  { key: 'payroll.view', label: 'View Payroll & Payslips', module: 'Payroll' },
  { key: 'payroll.manage', label: 'Manage Salary & Generate Payroll', module: 'Payroll' },
  { key: 'recruitment.view', label: 'View Recruitment', module: 'Recruitment' },
  { key: 'recruitment.manage', label: 'Manage Jobs & Candidates', module: 'Recruitment' },
  { key: 'performance.view', label: 'View Performance Reviews', module: 'Performance' },
  { key: 'performance.manage', label: 'Manage Performance Reviews', module: 'Performance' },
  { key: 'reports.view', label: 'View Reports & Analytics', module: 'Reports' },
  { key: 'roles.manage', label: 'Create & Manage Roles & Permissions', module: 'Access Control' },
  { key: 'settings.manage', label: 'Manage System Settings & Users', module: 'Settings' },
];

export const ALL_PERMISSIONS = PERMISSIONS_CATALOG.map((p) => p.key);

export const DEFAULT_ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: ALL_PERMISSIONS,
  [ROLES.HR_ADMIN]: ALL_PERMISSIONS.filter((p) => p !== 'settings.manage'),
  [ROLES.DEPARTMENT_MANAGER]: [
    'dashboard.view',
    'profile.view',
    'employees.view',
    'attendance.view',
    'leaves.view',
    'leaves.approve',
    'recruitment.view',
    'performance.view',
    'performance.manage',
    'reports.view',
  ],
  [ROLES.EMPLOYEE]: [
    'dashboard.view',
    'profile.view',
    'attendance.view',
    'leaves.view',
    'payroll.view',
    'performance.view',
  ],
};
