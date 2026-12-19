export const ROLES = {
  SUPER_ADMIN: 'Super Admin',
  HR_ADMIN: 'HR Admin',
  DEPARTMENT_MANAGER: 'Department Manager',
  EMPLOYEE: 'Employee',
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

export const hasPermission = (user, permission) => {
  if (!user) return false;
  if (user.role === ROLES.SUPER_ADMIN) return true;
  const perms = Array.isArray(user.permissions)
    ? user.permissions
    : DEFAULT_ROLE_PERMISSIONS[user.role] || [];
  return perms.includes(permission);
};

export const hasAnyPermission = (user, permissions = []) => {
  if (!user) return false;
  if (user.role === ROLES.SUPER_ADMIN) return true;
  return permissions.some((p) => hasPermission(user, p));
};

export const getDashboardPathByRole = () => '/dashboard';

const ALL_NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard', permission: 'dashboard.view' },
  { label: 'My Profile', path: '/profile', icon: 'UserCircle', permission: 'profile.view', onlyRoles: [ROLES.EMPLOYEE] },
  { label: 'Employees', path: '/employees', icon: 'Users', permission: 'employees.view' },
  { label: 'Departments', path: '/departments', icon: 'Building2', permission: 'departments.view' },
  { label: 'Attendance', path: '/attendance', icon: 'Clock', permission: 'attendance.view' },
  { label: 'Leaves', path: '/leaves', icon: 'CalendarDays', permission: 'leaves.view' },
  { label: 'Payroll', path: '/payroll', icon: 'Wallet', permission: 'payroll.view' },
  { label: 'Recruitment', path: '/recruitment', icon: 'Briefcase', permission: 'recruitment.view' },
  { label: 'Performance', path: '/performance', icon: 'TrendingUp', permission: 'performance.view' },
  { label: 'Reports', path: '/reports', icon: 'BarChart3', permission: 'reports.view' },
  { label: 'Roles & Permissions', path: '/roles', icon: 'ShieldCheck', permission: 'roles.manage' },
  { label: 'Settings & Users', path: '/settings', icon: 'Settings', permission: 'settings.manage' },
];

export const getNavItemsForUser = (user) => {
  if (!user) return [];
  return ALL_NAV_ITEMS.filter((item) => {
    if (item.onlyRoles && !item.onlyRoles.includes(user.role)) {
      if ([ROLES.SUPER_ADMIN, ROLES.HR_ADMIN, ROLES.DEPARTMENT_MANAGER].includes(user.role)) {
        return false;
      }
    }
    return hasPermission(user, item.permission);
  });
};

export const NAV_ITEMS_BY_ROLE = {
  [ROLES.SUPER_ADMIN]: ALL_NAV_ITEMS.filter((i) => !i.onlyRoles),
  [ROLES.HR_ADMIN]: ALL_NAV_ITEMS.filter((i) => !i.onlyRoles && i.permission !== 'settings.manage'),
  [ROLES.DEPARTMENT_MANAGER]: ALL_NAV_ITEMS.filter((i) =>
    DEFAULT_ROLE_PERMISSIONS[ROLES.DEPARTMENT_MANAGER].includes(i.permission) && !i.onlyRoles
  ),
  [ROLES.EMPLOYEE]: ALL_NAV_ITEMS.filter((i) =>
    DEFAULT_ROLE_PERMISSIONS[ROLES.EMPLOYEE].includes(i.permission)
  ),
};
