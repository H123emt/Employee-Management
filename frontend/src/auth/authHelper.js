export const ROLES = {
  SUPER_ADMIN: 'Super Admin',
  HR_ADMIN: 'HR Admin',
  DEPARTMENT_MANAGER: 'Department Manager',
  EMPLOYEE: 'Employee',
};

export const getDashboardPathByRole = (role) => {
  switch (role) {
    case ROLES.SUPER_ADMIN:
      return '/dashboard';
    case ROLES.HR_ADMIN:
      return '/dashboard';
    case ROLES.DEPARTMENT_MANAGER:
      return '/dashboard';
    default:
      return '/dashboard';
  }
};

export const NAV_ITEMS_BY_ROLE = {
  [ROLES.SUPER_ADMIN]: [
    { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard' },
    { label: 'Employees', path: '/employees', icon: 'Users' },
    { label: 'Departments', path: '/departments', icon: 'Building2' },
    { label: 'Attendance', path: '/attendance', icon: 'Clock' },
    { label: 'Leaves', path: '/leaves', icon: 'CalendarDays' },
    { label: 'Payroll', path: '/payroll', icon: 'Wallet' },
    { label: 'Recruitment', path: '/recruitment', icon: 'Briefcase' },
    { label: 'Performance', path: '/performance', icon: 'TrendingUp' },
    { label: 'Reports', path: '/reports', icon: 'BarChart3' },
    { label: 'Settings & Users', path: '/settings', icon: 'Settings' },
  ],
  [ROLES.HR_ADMIN]: [
    { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard' },
    { label: 'Employees', path: '/employees', icon: 'Users' },
    { label: 'Departments', path: '/departments', icon: 'Building2' },
    { label: 'Attendance', path: '/attendance', icon: 'Clock' },
    { label: 'Leaves', path: '/leaves', icon: 'CalendarDays' },
    { label: 'Payroll', path: '/payroll', icon: 'Wallet' },
    { label: 'Recruitment', path: '/recruitment', icon: 'Briefcase' },
    { label: 'Performance', path: '/performance', icon: 'TrendingUp' },
    { label: 'Reports', path: '/reports', icon: 'BarChart3' },
  ],
  [ROLES.DEPARTMENT_MANAGER]: [
    { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard' },
    { label: 'My Team', path: '/employees', icon: 'Users' },
    { label: 'Attendance', path: '/attendance', icon: 'Clock' },
    { label: 'Leave Approvals', path: '/leaves', icon: 'CalendarDays' },
    { label: 'Recruitment', path: '/recruitment', icon: 'Briefcase' },
    { label: 'Performance', path: '/performance', icon: 'TrendingUp' },
    { label: 'Reports', path: '/reports', icon: 'BarChart3' },
  ],
  [ROLES.EMPLOYEE]: [
    { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard' },
    { label: 'My Profile', path: '/profile', icon: 'UserCircle' },
    { label: 'Attendance', path: '/attendance', icon: 'Clock' },
    { label: 'Leaves', path: '/leaves', icon: 'CalendarDays' },
    { label: 'Payslips', path: '/payroll', icon: 'Wallet' },
    { label: 'Performance', path: '/performance', icon: 'TrendingUp' },
  ],
};
