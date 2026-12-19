import {
  ALL_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSIONS_CATALOG,
} from '../auth/authHelper';

const DB_KEY = 'ems_demo_db_v5';
const SESSION_KEY = 'ems_demo_session_v5';

const createDefaultRoles = (todayIso) => [
  {
    _id: genId(),
    name: 'Super Admin',
    description: 'Full system access across all modules and settings',
    permissions: DEFAULT_ROLE_PERMISSIONS['Super Admin'],
    isSystem: true,
    isActive: true,
    createdAt: todayIso,
  },
  {
    _id: genId(),
    name: 'HR Admin',
    description: 'Manage employees, attendance, leaves, payroll, recruitment, and roles',
    permissions: DEFAULT_ROLE_PERMISSIONS['HR Admin'],
    isSystem: true,
    isActive: true,
    createdAt: todayIso,
  },
  {
    _id: genId(),
    name: 'Department Manager',
    description: 'Manage team attendance, leave approvals, and performance reviews',
    permissions: DEFAULT_ROLE_PERMISSIONS['Department Manager'],
    isSystem: true,
    isActive: true,
    createdAt: todayIso,
  },
  {
    _id: genId(),
    name: 'Employee',
    description: 'Self-service access to own profile, attendance, leaves, and payslips',
    permissions: DEFAULT_ROLE_PERMISSIONS['Employee'],
    isSystem: true,
    isActive: true,
    createdAt: todayIso,
  },
  {
    _id: genId(),
    name: 'Recruiter',
    description: 'Manage job postings, candidates, and interview scheduling',
    permissions: ['dashboard.view', 'profile.view', 'employees.view', 'recruitment.view', 'recruitment.manage'],
    isSystem: false,
    isActive: true,
    createdAt: todayIso,
  },
  {
    _id: genId(),
    name: 'Payroll Officer',
    description: 'Manage salary structures, monthly payroll generation, and reports',
    permissions: ['dashboard.view', 'profile.view', 'payroll.view', 'payroll.manage', 'attendance.view', 'reports.view'],
    isSystem: false,
    isActive: true,
    createdAt: todayIso,
  },
];

const genId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID().replace(/-/g, '').slice(0, 24)
    : `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 14)}`;

const createInitialDb = () => {
  const adminId = genId();
  const hrUserId = genId();
  const mgrUserId = genId();
  const emp1UserId = genId();

  const deptEng = genId();
  const deptHr = genId();
  const deptSales = genId();

  const desigSwe = genId();
  const desigHr = genId();
  const desigSales = genId();

  const empHr = genId();
  const empMgr = genId();
  const emp1 = genId();

  const job1 = genId();
  const cand1 = genId();

  const now = new Date();
  const curMonth = now.getMonth() + 1;
  const curYear = now.getFullYear();
  const todayIso = now.toISOString();

  return {
    users: [
      {
        _id: adminId,
        name: 'Super Admin',
        email: 'admin@gmail.com',
        password: 'admin@123',
        role: 'Super Admin',
        employee: null,
        isActive: true,
        lastLogin: null,
        createdAt: todayIso,
      },
      {
        _id: hrUserId,
        name: 'hr',
        email: 'hr@gmail.com',
        password: 'hrpassword@123',
        role: 'HR Admin',
        employee: empHr,
        isActive: true,
        lastLogin: null,
        createdAt: todayIso,
      },
      {
        _id: mgrUserId,
        name: 'manager',
        email: 'manager@gmail.com',
        password: 'managerpassword@123',
        role: 'Department Manager',
        employee: empMgr,
        isActive: true,
        lastLogin: null,
        createdAt: todayIso,
      },
      {
        _id: emp1UserId,
        name: 'emp1',
        email: 'emp1@gmail.com',
        password: 'emppassword@123',
        role: 'Employee',
        employee: emp1,
        isActive: true,
        lastLogin: null,
        createdAt: todayIso,
      },
    ],
    departments: [
      { _id: deptEng, name: 'Engineering', code: 'ENG', description: 'Software development', manager: empMgr, isActive: true, createdAt: todayIso },
      { _id: deptHr, name: 'Human Resources', code: 'HR', description: 'People operations', manager: empHr, isActive: true, createdAt: todayIso },
      { _id: deptSales, name: 'Sales', code: 'SAL', description: 'Business development', manager: empMgr, isActive: true, createdAt: todayIso },
    ],
    designations: [
      { _id: desigSwe, title: 'Software Engineer', department: deptEng, level: 'Mid', createdAt: todayIso },
      { _id: desigHr, title: 'HR Executive', department: deptHr, level: 'Mid', createdAt: todayIso },
      { _id: desigSales, title: 'Sales Executive', department: deptSales, level: 'Senior', createdAt: todayIso },
    ],
    employees: [
      {
        _id: empHr, employeeId: 'ID-0001', firstName: 'hr', lastName: '', email: 'hr@gmail.com',
        phone: '', department: deptHr, designation: desigHr, reportingManager: null,
        joiningDate: todayIso.split('T')[0], employmentType: 'Full-Time', employmentStatus: 'Active',
        photoUrl: '', documents: [], address: {}, user: hrUserId, createdAt: todayIso,
      },
      {
        _id: empMgr, employeeId: 'ID-0002', firstName: 'manager', lastName: '', email: 'manager@gmail.com',
        phone: '', department: deptSales, designation: desigSales, reportingManager: null,
        joiningDate: todayIso.split('T')[0], employmentType: 'Full-Time', employmentStatus: 'Active',
        photoUrl: '', documents: [], address: {}, user: mgrUserId, createdAt: todayIso,
      },
      {
        _id: emp1, employeeId: 'ID-0003', firstName: 'emp1', lastName: '', email: 'emp1@gmail.com',
        phone: '', department: deptEng, designation: desigSwe, reportingManager: empMgr,
        joiningDate: todayIso.split('T')[0], employmentType: 'Full-Time', employmentStatus: 'Active',
        photoUrl: '', documents: [], address: {}, user: emp1UserId, createdAt: todayIso,
      },
    ],
    attendance: [
      { _id: genId(), employee: emp1, date: todayIso, checkIn: todayIso, checkOut: null, workingHours: 0, status: 'Present', isLate: false, isEarlyDeparture: false },
    ],
    leaves: [
      { _id: genId(), employee: emp1, leaveType: 'Casual', startDate: todayIso.split('T')[0], endDate: todayIso.split('T')[0], totalDays: 1, reason: 'Personal work', status: 'Pending', createdAt: todayIso },
    ],
    leaveBalances: [
      { _id: genId(), employee: empHr, year: curYear, casual: { total: 12, used: 0 }, sick: { total: 10, used: 0 }, earned: { total: 15, used: 0 } },
      { _id: genId(), employee: empMgr, year: curYear, casual: { total: 12, used: 0 }, sick: { total: 10, used: 0 }, earned: { total: 15, used: 0 } },
      { _id: genId(), employee: emp1, year: curYear, casual: { total: 12, used: 0 }, sick: { total: 10, used: 0 }, earned: { total: 15, used: 0 } },
    ],
    holidays: [
      { _id: genId(), name: 'New Year Day', date: `${curYear + 1}-01-01`, type: 'Public', createdAt: todayIso },
    ],
    salaryStructures: [
      { _id: genId(), employee: emp1, basicSalary: 4000, allowances: { housing: 500, transport: 200, medical: 150 }, deductions: { tax: 300, providentFund: 150 }, updatedAt: todayIso },
    ],
    payrolls: [
      { _id: genId(), employee: emp1, month: curMonth, year: curYear, basicSalary: 4000, allowances: { housing: 500, transport: 200, medical: 150 }, totalAllowances: 850, deductions: { tax: 300, providentFund: 150 }, totalDeductions: 450, grossSalary: 4850, netSalary: 4400, status: 'Processed', createdAt: todayIso },
    ],
    jobs: [
      { _id: job1, title: 'Software Engineer', department: deptEng, location: 'Remote', openings: 1, employmentType: 'Full-Time', description: 'Full-stack web development.', status: 'Open', createdAt: todayIso },
    ],
    candidates: [
      { _id: cand1, jobPosting: job1, firstName: 'Candidate', lastName: 'One', email: 'candidate1@gmail.com', experienceYears: 2, resumeUrl: '', status: 'Applied', createdAt: todayIso },
    ],
    interviews: [
      { _id: genId(), candidate: cand1, jobPosting: job1, interviewer: empMgr, scheduledAt: new Date(now.getTime() + 86400000).toISOString(), mode: 'Video', status: 'Scheduled', createdAt: todayIso },
    ],
    reviews: [
      {
        _id: genId(),
        employee: emp1,
        reviewer: empMgr,
        reviewPeriod: `Q4 ${curYear}`,
        goals: [{ _id: genId(), title: 'Complete assigned sprint tasks', status: 'In Progress', progress: 60 }],
        rating: 4,
        managerFeedback: 'Good progress.',
        status: 'Submitted',
        createdAt: todayIso,
      },
    ],
    notifications: [
      { _id: genId(), title: 'Half-Day Notice', message: 'Office will remain half-day for tomorrow', category: 'Announcement', isAnnouncement: true, isRead: false, createdAt: todayIso },
    ],
    auditLogs: [
      { _id: genId(), actor: adminId, action: 'SYSTEM_INITIALIZED', module: 'Settings', targetId: null, createdAt: todayIso },
    ],
    roles: createDefaultRoles(todayIso),
    settings: {
      _id: genId(),
      companyName: 'Employee Management System',
      companyEmail: 'hr@gmail.com',
      workStartTime: '09:00',
      workEndTime: '18:00',
      lateThresholdMinutes: 15,
      defaultLeaveQuotas: { Casual: 12, Sick: 10, Earned: 15 },
      currency: 'INR',
    },
  };
};

const loadDb = () => {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const init = createInitialDb();
      localStorage.setItem(DB_KEY, JSON.stringify(init));
      return init;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.roles) || parsed.roles.length === 0) {
      parsed.roles = createDefaultRoles(new Date().toISOString());
      localStorage.setItem(DB_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    const init = createInitialDb();
    localStorage.setItem(DB_KEY, JSON.stringify(init));
    return init;
  }
};

const saveDb = (db) => {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
};

const fileToDataUrl = (file) =>
  new Promise((resolve) => {
    if (!file || typeof file === 'string') return resolve(file || '');
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });

const parseBody = async (data) => {
  if (!data) return {};
  if (data instanceof FormData) {
    const obj = {};
    for (const [k, v] of data.entries()) {
      if (v instanceof File) {
        obj[k] = await fileToDataUrl(v);
        obj[`${k}Name`] = v.name;
        obj[`${k}Type`] = v.type;
      } else {
        obj[k] = v;
      }
    }
    return obj;
  }
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
};

const ok = (config, status, message, data = null, meta = null) => {
  const payload = { success: true, message };
  if (data !== null) payload.data = data;
  if (meta !== null) payload.meta = meta;
  return { data: payload, status, statusText: 'OK', headers: {}, config };
};

const fail = (config, status, message) => {
  const err = new Error(message);
  err.response = {
    status,
    data: { success: false, message },
    headers: {},
    config,
  };
  err.config = config;
  return Promise.reject(err);
};

const paginate = (arr, params = {}) => {
  const page = Math.max(1, parseInt(params.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(params.limit, 10) || 10));
  const total = arr.length;
  const items = arr.slice((page - 1) * limit, page * limit);
  return {
    items,
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) || 1 },
  };
};

const populateEmployee = (db, empId) => {
  if (!empId) return null;
  const emp = db.employees.find((e) => e._id === empId);
  if (!emp) return null;
  const dept = db.departments.find((d) => d._id === emp.department) || null;
  const desig = db.designations.find((d) => d._id === emp.designation) || null;
  const mgr = db.employees.find((e) => e._id === emp.reportingManager) || null;
  const usr = db.users.find((u) => u._id === emp.user) || null;
  return {
    ...emp,
    department: dept ? { _id: dept._id, name: dept.name, code: dept.code, manager: dept.manager } : null,
    designation: desig ? { _id: desig._id, title: desig.title, level: desig.level } : null,
    reportingManager: mgr ? { _id: mgr._id, employeeId: mgr.employeeId, firstName: mgr.firstName, lastName: mgr.lastName } : null,
    user: usr ? { _id: usr._id, role: usr.role, isActive: usr.isActive, lastLogin: usr.lastLogin } : null,
  };
};

const getSessionUser = (db) => {
  const uid = localStorage.getItem(SESSION_KEY);
  if (!uid) return null;
  const u = db.users.find((x) => x._id === uid && x.isActive);
  if (!u) return null;
  const safe = { ...u };
  delete safe.password;
  safe.employee = u.employee ? populateEmployee(db, u.employee) : null;
  const roleDoc = (db.roles || []).find((r) => r.name === u.role && r.isActive !== false);
  safe.permissions = roleDoc?.permissions || DEFAULT_ROLE_PERMISSIONS[u.role] || [];
  return safe;
};

const addAudit = (db, actorId, action, module, targetId = null) => {
  if (!actorId) return;
  db.auditLogs.unshift({
    _id: genId(),
    actor: actorId,
    action,
    module,
    targetId,
    createdAt: new Date().toISOString(),
  });
};

const getOrCreateLeaveBalance = (db, employeeId, year = new Date().getFullYear()) => {
  let bal = db.leaveBalances.find((b) => b.employee === employeeId && b.year === year);
  if (!bal) {
    const q = db.settings.defaultLeaveQuotas || { Casual: 12, Sick: 10, Earned: 15 };
    bal = {
      _id: genId(),
      employee: employeeId,
      year,
      casual: { total: q.Casual, used: 0 },
      sick: { total: q.Sick, used: 0 },
      earned: { total: q.Earned, used: 0 },
    };
    db.leaveBalances.push(bal);
  }
  return bal;
};

const buildSimplePdfBlob = (lines) => {
  const esc = (s) => String(s).replace(/[()\\]/g, '\\$&');
  const textOps = lines
    .map((line, i) => `BT /F1 11 Tf 50 ${750 - i * 20} Td (${esc(line)}) Tj ET`)
    .join('\n');
  const content = `${textOps}\n`;
  const pdf = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length ${content.length} >> stream
${content}endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000390 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
458
%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
};

export const dummyData = async (config) => {
  const db = loadDb();
  const method = (config.method || 'get').toUpperCase();
  const rawUrl = config.url || '';
  const path = rawUrl.split('?')[0];
  const params = config.params || {};
  const body = await parseBody(config.data);
  const currentUser = getSessionUser(db);

  const requireAuth = () => {
    if (!currentUser) return false;
    return true;
  };

  const isAdminOrHR = currentUser && ['Super Admin', 'HR Admin'].includes(currentUser.role);
  const isManager = currentUser && currentUser.role === 'Department Manager';
  const myEmpId = currentUser?.employee?._id || null;
  const getTeamEmpIds = () => {
    const managedDeptIds = db.departments.filter((d) => d.manager === myEmpId).map((d) => d._id);
    return db.employees
      .filter((e) => managedDeptIds.includes(e.department) || e.reportingManager === myEmpId || e._id === myEmpId)
      .map((e) => e._id);
  };

  // AUTH
  if (method === 'POST' && path === '/auth/login') {
    const email = (body.email || '').toLowerCase();
    const user = db.users.find((u) => u.email === email && u.password === body.password);
    if (!user) return fail(config, 401, 'Invalid email or password');
    if (!user.isActive) return fail(config, 403, 'Account is deactivated');
    user.lastLogin = new Date().toISOString();
    localStorage.setItem(SESSION_KEY, user._id);
    addAudit(db, user._id, 'USER_LOGIN', 'Auth', user._id);
    saveDb(db);
    return ok(config, 200, 'Login successful', { user: getSessionUser(db) });
  }

  if (method === 'POST' && path === '/auth/logout') {
    localStorage.removeItem(SESSION_KEY);
    return ok(config, 200, 'Logged out successfully');
  }

  if (method === 'GET' && path === '/auth/me') {
    if (!requireAuth()) return fail(config, 401, 'Authentication required');
    return ok(config, 200, 'Authenticated user fetched', { user: currentUser });
  }

  if (method === 'POST' && path === '/auth/forgot-password') {
    const email = (body.email || '').toLowerCase();
    const user = db.users.find((u) => u.email === email);
    if (user) {
      user.resetToken = genId();
      saveDb(db);
      return ok(config, 200, 'Reset link generated.', { resetToken: user.resetToken });
    }
    return ok(config, 200, 'If that email exists, a reset link has been generated.');
  }

  if (method === 'POST' && path === '/auth/reset-password') {
    const user = db.users.find((u) => u.resetToken === body.token);
    if (!user) return fail(config, 400, 'Invalid or expired reset token');
    user.password = body.password;
    delete user.resetToken;
    saveDb(db);
    return ok(config, 200, 'Password reset successfully');
  }

  if (!requireAuth()) return fail(config, 401, 'Authentication required');

  if (method === 'PUT' && path === '/auth/change-password') {
    if (!['Super Admin', 'HR Admin'].includes(currentUser.role)) {
      return fail(config, 403, 'Access denied. Only HR Admin or Super Admin can change passwords.');
    }
    const u = db.users.find((x) => x._id === currentUser._id);
    if (!u || u.password !== body.currentPassword) return fail(config, 400, 'Current password is incorrect');
    u.password = body.newPassword;
    saveDb(db);
    return ok(config, 200, 'Password updated successfully');
  }

  // ROLES & PERMISSIONS
  if (method === 'GET' && path === '/roles/permissions') {
    return ok(config, 200, 'Permissions catalog fetched', PERMISSIONS_CATALOG);
  }

  if (method === 'GET' && path === '/roles') {
    if (!['Super Admin', 'HR Admin'].includes(currentUser.role)) {
      return fail(config, 403, 'Access denied. You do not have permission to view roles.');
    }
    return ok(config, 200, 'Roles fetched', db.roles || []);
  }

  if (method === 'POST' && path === '/roles') {
    if (!['Super Admin', 'HR Admin'].includes(currentUser.role)) {
      return fail(config, 403, 'Access denied. Only Super Admin or HR Admin can create roles.');
    }
    const name = (body.name || '').trim();
    if (name.length < 2) return fail(config, 400, 'Role name must be at least 2 characters');
    if (name.toLowerCase() === 'super admin') {
      return fail(config, 400, 'Cannot create a duplicate Super Admin role');
    }
    if ((db.roles || []).some((r) => r.name.toLowerCase() === name.toLowerCase())) {
      return fail(config, 409, 'A role with this name already exists');
    }
    const validPerms = [...new Set((body.permissions || []).filter((p) => ALL_PERMISSIONS.includes(p)))];
    if (currentUser.role !== 'Super Admin' && validPerms.includes('settings.manage')) {
      return fail(config, 403, 'Only Super Admin can grant system settings permission');
    }
    const newRole = {
      _id: genId(),
      name,
      description: (body.description || '').trim(),
      permissions: validPerms,
      isSystem: false,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    db.roles = [...(db.roles || []), newRole];
    addAudit(db, currentUser._id, 'ROLE_CREATED', 'Roles', newRole._id);
    saveDb(db);
    return ok(config, 201, 'Role created successfully', newRole);
  }

  if (method === 'PUT' && path.startsWith('/roles/')) {
    if (!['Super Admin', 'HR Admin'].includes(currentUser.role)) {
      return fail(config, 403, 'Access denied. Only Super Admin or HR Admin can update roles.');
    }
    const id = path.split('/')[2];
    const role = (db.roles || []).find((r) => r._id === id);
    if (!role) return fail(config, 404, 'Role not found');
    if (role.name === 'Super Admin') {
      return fail(config, 403, 'Super Admin role permissions cannot be modified');
    }
    if (currentUser.role !== 'Super Admin' && role.name === currentUser.role) {
      return fail(config, 403, 'You cannot modify permissions for your own role');
    }
    if (body.name && !role.isSystem) {
      const trimmed = body.name.trim();
      if (trimmed.length < 2) return fail(config, 400, 'Role name must be at least 2 characters');
      role.name = trimmed;
    }
    if (body.description !== undefined) {
      role.description = String(body.description).trim();
    }
    if (Array.isArray(body.permissions)) {
      const validPerms = [...new Set(body.permissions.filter((p) => ALL_PERMISSIONS.includes(p)))];
      if (currentUser.role !== 'Super Admin' && validPerms.includes('settings.manage')) {
        return fail(config, 403, 'Only Super Admin can grant system settings permission');
      }
      role.permissions = validPerms;
    }
    addAudit(db, currentUser._id, 'ROLE_UPDATED', 'Roles', id);
    saveDb(db);
    return ok(config, 200, 'Role updated successfully', role);
  }

  if (method === 'DELETE' && path.startsWith('/roles/')) {
    if (!['Super Admin', 'HR Admin'].includes(currentUser.role)) {
      return fail(config, 403, 'Access denied. Only Super Admin or HR Admin can delete roles.');
    }
    const id = path.split('/')[2];
    const role = (db.roles || []).find((r) => r._id === id);
    if (!role) return fail(config, 404, 'Role not found');
    if (role.isSystem) return fail(config, 400, 'System roles cannot be deleted');
    const assigned = db.users.filter((u) => u.role === role.name).length;
    if (assigned > 0) return fail(config, 400, `Cannot delete role assigned to ${assigned} user(s)`);
    db.roles = db.roles.filter((r) => r._id !== id);
    addAudit(db, currentUser._id, 'ROLE_DELETED', 'Roles', id);
    saveDb(db);
    return ok(config, 200, 'Role deleted successfully');
  }

  if (method === 'GET' && path === '/auth/users') {
    const list = db.users.map((u) => {
      const s = { ...u };
      delete s.password;
      return s;
    });
    const { items, meta } = paginate(list, params);
    return ok(config, 200, 'Users fetched', items, meta);
  }

  if (method === 'POST' && path === '/auth/users') {
    if (db.users.some((u) => u.email === body.email?.toLowerCase())) {
      return fail(config, 409, 'A user with this email already exists');
    }
    const newUser = {
      _id: genId(),
      name: body.name,
      email: body.email.toLowerCase(),
      password: body.password,
      role: body.role || 'Employee',
      employee: body.employeeId || null,
      isActive: true,
      lastLogin: null,
      createdAt: new Date().toISOString(),
    };
    db.users.unshift(newUser);
    addAudit(db, currentUser._id, 'USER_CREATED', 'Users', newUser._id);
    saveDb(db);
    const safe = { ...newUser };
    delete safe.password;
    return ok(config, 201, 'User created successfully', safe);
  }

  if (method === 'PUT' && path.startsWith('/auth/users/')) {
    const id = path.split('/')[3];
    const u = db.users.find((x) => x._id === id);
    if (!u) return fail(config, 404, 'User not found');
    Object.assign(u, body);
    addAudit(db, currentUser._id, 'USER_UPDATED', 'Users', id);
    saveDb(db);
    return ok(config, 200, 'User updated', u);
  }

  // DEPARTMENTS & DESIGNATIONS
  if (method === 'GET' && path === '/departments') {
    const list = db.departments.map((d) => ({
      ...d,
      manager: d.manager ? populateEmployee(db, d.manager) : null,
      employeeCount: db.employees.filter((e) => e.department === d._id).length,
    }));
    return ok(config, 200, 'Departments fetched', list);
  }

  if (method === 'POST' && path === '/departments') {
    if (db.departments.some((d) => d.code === body.code?.toUpperCase() || d.name === body.name)) {
      return fail(config, 409, 'Department name or code already exists');
    }
    const dept = {
      _id: genId(),
      name: body.name,
      code: (body.code || '').toUpperCase(),
      description: body.description || '',
      manager: body.manager || null,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    db.departments.push(dept);
    addAudit(db, currentUser._id, 'DEPARTMENT_CREATED', 'Departments', dept._id);
    saveDb(db);
    return ok(config, 201, 'Department created', dept);
  }

  if (method === 'PUT' && path.startsWith('/departments/') && !path.includes('designations')) {
    const id = path.split('/')[2];
    const dept = db.departments.find((d) => d._id === id);
    if (!dept) return fail(config, 404, 'Department not found');
    Object.assign(dept, body, { manager: body.manager || null });
    saveDb(db);
    return ok(config, 200, 'Department updated', dept);
  }

  if (method === 'DELETE' && path.startsWith('/departments/') && !path.includes('designations')) {
    const id = path.split('/')[2];
    if (db.employees.some((e) => e.department === id)) {
      return fail(config, 400, 'Cannot delete department with assigned employees.');
    }
    db.departments = db.departments.filter((d) => d._id !== id);
    db.designations = db.designations.filter((d) => d.department !== id);
    saveDb(db);
    return ok(config, 200, 'Department deleted');
  }

  if (method === 'GET' && path === '/departments/designations/all') {
    const list = db.designations.map((des) => ({
      ...des,
      department: db.departments.find((d) => d._id === des.department) || null,
    }));
    return ok(config, 200, 'Designations fetched', list);
  }

  if (method === 'POST' && path === '/departments/designations') {
    const desig = {
      _id: genId(),
      title: body.title,
      department: body.department,
      level: body.level || 'Mid',
      createdAt: new Date().toISOString(),
    };
    db.designations.push(desig);
    saveDb(db);
    return ok(config, 201, 'Designation created', desig);
  }

  if (method === 'DELETE' && path.startsWith('/departments/designations/')) {
    const id = path.split('/')[3];
    db.designations = db.designations.filter((d) => d._id !== id);
    saveDb(db);
    return ok(config, 200, 'Designation deleted');
  }

  // EMPLOYEES
  if (method === 'GET' && path === '/employees/me') {
    if (!currentUser.employee) return fail(config, 404, 'No employee profile linked');
    return ok(config, 200, 'Profile fetched', currentUser.employee);
  }

  if (method === 'GET' && path === '/employees') {
    let source = db.employees;
    if (!isAdminOrHR) {
      if (isManager) {
        const teamIds = getTeamEmpIds();
        source = source.filter((e) => teamIds.includes(e._id));
      } else if (!(currentUser.permissions || []).includes('employees.view')) {
        source = source.filter((e) => e._id === myEmpId);
      }
    }
    let list = source.map((e) => populateEmployee(db, e._id));
    if (params.department) list = list.filter((e) => e.department?._id === params.department);
    if (params.status) list = list.filter((e) => e.employmentStatus === params.status);
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (e) =>
          e.firstName.toLowerCase().includes(q) ||
          e.lastName.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.employeeId.toLowerCase().includes(q)
      );
    }
    const { items, meta } = paginate(list, params);
    return ok(config, 200, 'Employees fetched', items, meta);
  }

  if (method === 'POST' && path === '/employees') {
    const email = (body.email || '').toLowerCase();
    if (db.employees.some((e) => e.email === email)) {
      return fail(config, 409, 'Employee with this email already exists');
    }
    const nextNum = db.employees.length + 1;
    const emp = {
      _id: genId(),
      employeeId: `ID-${String(nextNum).padStart(4, '0')}`,
      firstName: body.firstName,
      lastName: body.lastName,
      email,
      phone: body.phone || '',
      department: body.department || null,
      designation: body.designation || null,
      reportingManager: body.reportingManager || null,
      joiningDate: body.joiningDate || new Date().toISOString(),
      employmentType: body.employmentType || 'Full-Time',
      employmentStatus: body.employmentStatus || 'Active',
      photoUrl: '',
      documents: [],
      address: {},
      bankDetails: body.bankDetails || {},
      systemNumber: body.systemNumber || '',
      systemPassword: body.systemPassword || '',
      accountPassword: body.createAccount && body.password ? body.password : '',
      user: null,
      createdAt: new Date().toISOString(),
    };

    if (body.createAccount && body.password && !db.users.some((u) => u.email === email)) {
      const userId = genId();
      db.users.unshift({
        _id: userId,
        name: `${emp.firstName} ${emp.lastName}`,
        email,
        password: body.password,
        role: body.role || 'Employee',
        employee: emp._id,
        isActive: true,
        lastLogin: null,
        createdAt: new Date().toISOString(),
      });
      emp.user = userId;
    }

    db.employees.unshift(emp);
    getOrCreateLeaveBalance(db, emp._id);
    addAudit(db, currentUser._id, 'EMPLOYEE_CREATED', 'Employees', emp._id);
    saveDb(db);
    return ok(config, 201, 'Employee created successfully', populateEmployee(db, emp._id));
  }

  if (method === 'PUT' && path.startsWith('/employees/')) {
    if (!['Super Admin', 'HR Admin'].includes(currentUser.role)) {
      return fail(config, 403, 'Only HR Admin or Super Admin can modify employee records');
    }
    const id = path.split('/')[2];
    const emp = db.employees.find((e) => e._id === id);
    if (!emp) return fail(config, 404, 'Employee not found');
    const fields = { ...body };
    const newPassword = fields.password;
    const newRole = fields.role;
    const createAccount = fields.createAccount;
    delete fields.password;
    delete fields.role;
    delete fields.createAccount;

    Object.assign(emp, {
      ...fields,
      department: fields.department || null,
      designation: fields.designation || null,
    });

    if (emp.user) {
      const linkedUser = db.users.find((u) => u._id === emp.user);
      if (linkedUser) {
        if (newPassword && newPassword.trim().length >= 8) {
          linkedUser.password = newPassword;
          emp.accountPassword = newPassword;
        }
        if (newRole) linkedUser.role = newRole;
      }
    } else if (createAccount && newPassword && newPassword.trim().length >= 8) {
      const userId = genId();
      db.users.unshift({
        _id: userId,
        name: `${emp.firstName} ${emp.lastName}`,
        email: emp.email.toLowerCase(),
        password: newPassword,
        role: newRole || 'Employee',
        employee: emp._id,
        isActive: true,
        lastLogin: null,
        createdAt: new Date().toISOString(),
      });
      emp.user = userId;
      emp.accountPassword = newPassword;
    }

    addAudit(db, currentUser._id, 'EMPLOYEE_UPDATED', 'Employees', id);
    saveDb(db);
    return ok(config, 200, 'Employee updated successfully', populateEmployee(db, id));
  }

  if (method === 'DELETE' && path.startsWith('/employees/')) {
    const id = path.split('/')[2];
    db.employees = db.employees.filter((e) => e._id !== id);
    addAudit(db, currentUser._id, 'EMPLOYEE_DELETED', 'Employees', id);
    saveDb(db);
    return ok(config, 200, 'Employee deleted successfully');
  }

  if (method === 'POST' && path.endsWith('/photo')) {
    const id = path.split('/')[2];
    const emp = db.employees.find((e) => e._id === id);
    if (!emp) return fail(config, 404, 'Employee not found');
    emp.photoUrl = body.photo || '';
    saveDb(db);
    return ok(config, 200, 'Photo uploaded successfully', { photoUrl: emp.photoUrl });
  }

  if (method === 'POST' && path.endsWith('/documents')) {
    const id = path.split('/')[2];
    const emp = db.employees.find((e) => e._id === id);
    if (!emp) return fail(config, 404, 'Employee not found');
    emp.documents.push({
      _id: genId(),
      title: body.title || body.documentName || 'Document',
      fileUrl: body.document || '',
      uploadedAt: new Date().toISOString(),
    });
    saveDb(db);
    return ok(config, 201, 'Document uploaded successfully', emp.documents);
  }

  // ATTENDANCE
  const todayKey = new Date().toISOString().split('T')[0];
  if (method === 'GET' && path === '/attendance/today') {
    const rec = currentUser.employee
      ? db.attendance.find((a) => a.employee === currentUser.employee._id && a.date.startsWith(todayKey))
      : null;
    return ok(config, 200, 'Today status fetched', rec || null);
  }

  if (method === 'POST' && path === '/attendance/check-in') {
    if (!currentUser.employee) return fail(config, 400, 'No employee profile linked to your account');
    const existing = db.attendance.find((a) => a.employee === currentUser.employee._id && a.date.startsWith(todayKey));
    if (existing?.checkIn) return fail(config, 400, 'You have already checked in today');
    const rec = {
      _id: genId(),
      employee: currentUser.employee._id,
      date: new Date().toISOString(),
      checkIn: new Date().toISOString(),
      checkOut: null,
      workingHours: 0,
      status: body.status || 'Present',
      isLate: false,
      isEarlyDeparture: false,
    };
    db.attendance.unshift(rec);
    saveDb(db);
    return ok(config, 200, 'Checked in successfully', rec);
  }

  if (method === 'POST' && path === '/attendance/check-out') {
    if (!currentUser.employee) return fail(config, 400, 'No employee profile linked');
    const rec = db.attendance.find((a) => a.employee === currentUser.employee._id && a.date.startsWith(todayKey));
    if (!rec || !rec.checkIn) return fail(config, 400, 'Check in first');
    const now = new Date();
    rec.checkOut = now.toISOString();
    rec.workingHours = Math.round(((now - new Date(rec.checkIn)) / 3600000) * 100) / 100;
    saveDb(db);
    return ok(config, 200, 'Checked out successfully', rec);
  }

  if (method === 'GET' && path === '/attendance') {
    let source = db.attendance;
    if (!isAdminOrHR) {
      if (isManager) {
        const teamIds = getTeamEmpIds();
        source = source.filter((a) => teamIds.includes(a.employee));
      } else if (!(currentUser.permissions || []).includes('attendance.mark')) {
        source = source.filter((a) => a.employee === myEmpId);
      }
    }
    let list = source.map((a) => ({
      ...a,
      employee: populateEmployee(db, a.employee),
    }));
    if (params.month && params.year) {
      const m = Number(params.month);
      const y = Number(params.year);
      list = list.filter((a) => {
        const dt = new Date(a.date);
        return dt.getMonth() + 1 === m && dt.getFullYear() === y;
      });
    }
    const { items, meta } = paginate(list, params);
    return ok(config, 200, 'Attendance fetched', items, meta);
  }

  if (method === 'POST' && path === '/attendance/manual') {
    const rec = {
      _id: genId(),
      employee: body.employee,
      date: new Date(body.date).toISOString(),
      checkIn: null,
      checkOut: null,
      workingHours: body.status === 'Present' ? 8 : 0,
      status: body.status,
      notes: body.notes || '',
      isLate: false,
      isEarlyDeparture: false,
    };
    db.attendance.unshift(rec);
    saveDb(db);
    return ok(config, 200, 'Attendance updated', rec);
  }

  if (method === 'GET' && path === '/attendance/report') {
    const summaryMap = {};
    db.attendance.forEach((a) => {
      const emp = db.employees.find((e) => e._id === a.employee);
      if (!emp) return;
      if (!summaryMap[emp._id]) {
        summaryMap[emp._id] = {
          _id: emp._id,
          employeeId: emp.employeeId,
          name: `${emp.firstName} ${emp.lastName}`,
          presentDays: 0,
          halfDays: 0,
          absentDays: 0,
          lateCount: 0,
          totalHours: 0,
        };
      }
      if (a.status === 'Present' || a.status === 'Work From Home') summaryMap[emp._id].presentDays += 1;
      if (a.status === 'Half-Day') summaryMap[emp._id].halfDays += 1;
      if (a.status === 'Absent') summaryMap[emp._id].absentDays += 1;
      if (a.isLate) summaryMap[emp._id].lateCount += 1;
      summaryMap[emp._id].totalHours += a.workingHours || 0;
    });
    return ok(config, 200, 'Report generated', Object.values(summaryMap));
  }

  // LEAVES & HOLIDAYS
  if (method === 'GET' && path === '/leaves/balance') {
    const empId = params.employeeId || currentUser.employee?._id;
    if (!empId) return ok(config, 200, 'No balance', null);
    const bal = getOrCreateLeaveBalance(db, empId);
    saveDb(db);
    return ok(config, 200, 'Leave balance fetched', bal);
  }

  if (method === 'GET' && path === '/leaves') {
    let source = db.leaves;
    if (!isAdminOrHR) {
      if (isManager) {
        const teamIds = getTeamEmpIds();
        source = source.filter((l) => teamIds.includes(l.employee));
      } else if (!(currentUser.permissions || []).includes('leaves.approve')) {
        source = source.filter((l) => l.employee === myEmpId);
      }
    }
    const list = source.map((l) => ({
      ...l,
      employee: populateEmployee(db, l.employee),
    }));
    const { items, meta } = paginate(list, params);
    return ok(config, 200, 'Leave requests fetched', items, meta);
  }

  if (method === 'POST' && path === '/leaves') {
    const empId = body.employee || currentUser.employee?._id;
    if (!empId) return fail(config, 400, 'Please select an employee');
    const s = new Date(body.startDate);
    const e = new Date(body.endDate);
    if (e < s) return fail(config, 400, 'End date cannot be earlier than start date');
    const totalDays = Math.floor((e - s) / 86400000) + 1;
    const leave = {
      _id: genId(),
      employee: empId,
      leaveType: body.leaveType,
      startDate: body.startDate,
      endDate: body.endDate,
      totalDays,
      reason: body.reason,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    db.leaves.unshift(leave);
    saveDb(db);
    return ok(config, 201, 'Leave application submitted', leave);
  }

  if (method === 'PUT' && path.endsWith('/review')) {
    const id = path.split('/')[2];
    const leave = db.leaves.find((l) => l._id === id);
    if (!leave) return fail(config, 404, 'Leave not found');
    leave.status = body.decision;
    if (body.decision === 'Approved') {
      const bal = getOrCreateLeaveBalance(db, leave.employee);
      const key = leave.leaveType.toLowerCase();
      if (bal[key]) bal[key].used += leave.totalDays;
    }
    addAudit(db, currentUser._id, `LEAVE_${body.decision?.toUpperCase()}`, 'Leaves', id);
    saveDb(db);
    return ok(config, 200, `Leave ${leave.status}`, leave);
  }

  if (method === 'PUT' && path.endsWith('/cancel')) {
    const id = path.split('/')[2];
    const leave = db.leaves.find((l) => l._id === id);
    if (leave) leave.status = 'Cancelled';
    saveDb(db);
    return ok(config, 200, 'Leave cancelled', leave);
  }

  if (method === 'GET' && path === '/leaves/holidays') {
    return ok(config, 200, 'Holidays fetched', db.holidays);
  }

  if (method === 'POST' && path === '/leaves/holidays') {
    const h = { _id: genId(), ...body, createdAt: new Date().toISOString() };
    db.holidays.push(h);
    saveDb(db);
    return ok(config, 201, 'Holiday added', h);
  }

  if (method === 'DELETE' && path.startsWith('/leaves/holidays/')) {
    const id = path.split('/')[3];
    db.holidays = db.holidays.filter((h) => h._id !== id);
    saveDb(db);
    return ok(config, 200, 'Holiday deleted');
  }

  // PAYROLL
  if (method === 'GET' && path === '/payroll/structures') {
    let source = db.salaryStructures;
    if (!isAdminOrHR && !(currentUser.permissions || []).includes('payroll.manage')) {
      source = source.filter((s) => s.employee === myEmpId);
    }
    const list = source.map((s) => ({
      ...s,
      employee: populateEmployee(db, s.employee),
    }));
    return ok(config, 200, 'Salary structures fetched', list);
  }

  if (method === 'POST' && path === '/payroll/structures') {
    const idx = db.salaryStructures.findIndex((s) => s.employee === body.employee);
    const struct = {
      _id: idx >= 0 ? db.salaryStructures[idx]._id : genId(),
      employee: body.employee,
      basicSalary: Number(body.basicSalary || 0),
      allowances: body.allowances || {},
      deductions: body.deductions || {},
      updatedAt: new Date().toISOString(),
    };
    if (idx >= 0) db.salaryStructures[idx] = struct;
    else db.salaryStructures.unshift(struct);
    saveDb(db);
    return ok(config, 200, 'Salary structure saved', struct);
  }

  if (method === 'GET' && path === '/payroll') {
    let source = db.payrolls;
    if (!isAdminOrHR && !(currentUser.permissions || []).includes('payroll.manage')) {
      source = source.filter((p) => p.employee === myEmpId);
    }
    const list = source.map((p) => ({
      ...p,
      employee: populateEmployee(db, p.employee),
    }));
    const { items, meta } = paginate(list, params);
    return ok(config, 200, 'Payrolls fetched', items, meta);
  }

  if (method === 'POST' && path === '/payroll/generate') {
    const m = Number(body.month);
    const y = Number(body.year);
    const created = [];
    for (const s of db.salaryStructures) {
      if (db.payrolls.some((p) => p.employee === s.employee && p.month === m && p.year === y)) continue;
      const totalAllowances =
        (s.allowances?.housing || 0) +
        (s.allowances?.transport || 0) +
        (s.allowances?.medical || 0) +
        (s.allowances?.other || 0);
      const totalDeductions =
        (s.deductions?.tax || 0) +
        (s.deductions?.providentFund || 0) +
        (s.deductions?.insurance || 0) +
        (s.deductions?.other || 0);
      const grossSalary = s.basicSalary + totalAllowances;
      const netSalary = Math.max(0, grossSalary - totalDeductions);
      const p = {
        _id: genId(),
        employee: s.employee,
        month: m,
        year: y,
        basicSalary: s.basicSalary,
        allowances: s.allowances,
        totalAllowances,
        deductions: s.deductions,
        totalDeductions,
        grossSalary,
        netSalary,
        status: 'Processed',
        createdAt: new Date().toISOString(),
      };
      db.payrolls.unshift(p);
      created.push(p);
    }
    addAudit(db, currentUser._id, 'PAYROLL_GENERATED', 'Payroll');
    saveDb(db);
    return ok(config, 201, `Payroll generated for ${created.length} employee(s)`, created);
  }

  if (method === 'PUT' && path.endsWith('/pay')) {
    const id = path.split('/')[2];
    const p = db.payrolls.find((x) => x._id === id);
    if (!p) return fail(config, 404, 'Payroll not found');
    p.status = 'Paid';
    p.paidAt = new Date().toISOString();
    saveDb(db);
    return ok(config, 200, 'Payroll marked as Paid', p);
  }

  if (method === 'GET' && path.endsWith('/payslip')) {
    const id = path.split('/')[2];
    const p = db.payrolls.find((x) => x._id === id);
    if (!p) return fail(config, 404, 'Payroll not found');
    if (!isAdminOrHR && !(currentUser.permissions || []).includes('payroll.manage') && p.employee !== myEmpId) {
      return fail(config, 403, 'Access denied');
    }
    const emp = populateEmployee(db, p.employee);
    const blob = buildSimplePdfBlob([
      db.settings.companyName || 'Employee Management System',
      `Monthly Salary Payslip - ${p.month}/${p.year}`,
      `Employee: ${emp?.firstName || ''} ${emp?.lastName || ''} (${emp?.employeeId || ''})`,
      `Basic Salary: Rs. ${p.basicSalary}`,
      `Total Allowances: Rs. ${p.totalAllowances}`,
      `Gross Salary: Rs. ${p.grossSalary}`,
      `Total Deductions: Rs. ${p.totalDeductions}`,
      `Net Salary Payable: Rs. ${p.netSalary}`,
      `Status: ${p.status}`,
    ]);
    return { data: blob, status: 200, statusText: 'OK', headers: {}, config };
  }

  // RECRUITMENT
  if (method === 'GET' && path === '/recruitment/jobs') {
    const list = db.jobs.map((j) => ({
      ...j,
      department: db.departments.find((d) => d._id === j.department) || null,
    }));
    return ok(config, 200, 'Jobs fetched', list);
  }

  if (method === 'POST' && path === '/recruitment/jobs') {
    const j = { _id: genId(), ...body, status: 'Open', employmentType: body.employmentType || 'Full-Time', createdAt: new Date().toISOString() };
    db.jobs.unshift(j);
    saveDb(db);
    return ok(config, 201, 'Job created', j);
  }

  if (method === 'GET' && path === '/recruitment/candidates') {
    const list = db.candidates.map((c) => ({
      ...c,
      jobPosting: db.jobs.find((j) => j._id === c.jobPosting) || null,
    }));
    return ok(config, 200, 'Candidates fetched', list);
  }

  if (method === 'POST' && path === '/recruitment/candidates') {
    const c = {
      _id: genId(),
      jobPosting: body.jobPosting,
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      experienceYears: Number(body.experienceYears || 0),
      resumeUrl: body.resume || '',
      status: 'Applied',
      createdAt: new Date().toISOString(),
    };
    db.candidates.unshift(c);
    saveDb(db);
    return ok(config, 201, 'Candidate added', c);
  }

  if (method === 'PUT' && path.startsWith('/recruitment/candidates/') && path.endsWith('/status')) {
    const id = path.split('/')[3];
    const c = db.candidates.find((x) => x._id === id);
    if (c) c.status = body.status;
    saveDb(db);
    return ok(config, 200, 'Candidate status updated', c);
  }

  if (method === 'GET' && path === '/recruitment/interviews') {
    const list = db.interviews.map((i) => ({
      ...i,
      candidate: db.candidates.find((c) => c._id === i.candidate) || null,
      jobPosting: db.jobs.find((j) => j._id === i.jobPosting) || null,
      interviewer: populateEmployee(db, i.interviewer),
    }));
    return ok(config, 200, 'Interviews fetched', list);
  }

  if (method === 'POST' && path === '/recruitment/interviews') {
    const i = { _id: genId(), ...body, status: 'Scheduled', createdAt: new Date().toISOString() };
    db.interviews.unshift(i);
    const cand = db.candidates.find((c) => c._id === body.candidate);
    if (cand) cand.status = 'Interview';
    saveDb(db);
    return ok(config, 201, 'Interview scheduled', i);
  }

  // PERFORMANCE
  if (method === 'GET' && path === '/performance') {
    let source = db.reviews;
    if (!isAdminOrHR) {
      if (isManager) {
        const teamIds = getTeamEmpIds();
        source = source.filter((r) => teamIds.includes(r.employee));
      } else if (!(currentUser.permissions || []).includes('performance.manage')) {
        source = source.filter((r) => r.employee === myEmpId);
      }
    }
    const list = source.map((r) => ({
      ...r,
      employee: populateEmployee(db, r.employee),
      reviewer: populateEmployee(db, r.reviewer),
    }));
    return ok(config, 200, 'Reviews fetched', list);
  }

  if (method === 'POST' && path === '/performance') {
    const rev = {
      _id: genId(),
      ...body,
      reviewer: currentUser.employee?._id || null,
      createdAt: new Date().toISOString(),
    };
    db.reviews.unshift(rev);
    saveDb(db);
    return ok(config, 201, 'Performance review created', rev);
  }

  if (method === 'PUT' && path.startsWith('/performance/')) {
    const id = path.split('/')[2];
    const rev = db.reviews.find((r) => r._id === id);
    if (rev) Object.assign(rev, body);
    saveDb(db);
    return ok(config, 200, 'Review updated', rev);
  }

  // NOTIFICATIONS
  if (method === 'GET' && path === '/notifications') {
    const list = db.notifications.filter((n) => n.isAnnouncement || n.recipient === currentUser._id);
    const unreadCount = list.filter((n) => !n.isRead).length;
    return ok(config, 200, 'Notifications fetched', { notifications: list, unreadCount });
  }

  if (method === 'PUT' && path === '/notifications/read-all') {
    db.notifications.forEach((n) => {
      n.isRead = true;
    });
    saveDb(db);
    return ok(config, 200, 'All read');
  }

  if (method === 'PUT' && path.startsWith('/notifications/') && path.endsWith('/read')) {
    const id = path.split('/')[2];
    const n = db.notifications.find((x) => x._id === id);
    if (n) n.isRead = true;
    saveDb(db);
    return ok(config, 200, 'Marked read');
  }

  if (method === 'POST' && path === '/notifications/announcements') {
    const ann = {
      _id: genId(),
      title: body.title,
      message: body.message,
      category: 'Announcement',
      isAnnouncement: true,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    db.notifications.unshift(ann);
    saveDb(db);
    return ok(config, 201, 'Announcement published', ann);
  }

  // DASHBOARD, REPORTS, SETTINGS, AUDIT LOGS
  if (method === 'GET' && path === '/dashboard/stats') {
    const deptStats = db.departments.map((d) => ({
      name: d.name,
      code: d.code,
      count: db.employees.filter((e) => e.department === d._id).length,
    }));
    const now = new Date();
    const curPayrolls = db.payrolls.filter((p) => p.month === now.getMonth() + 1 && p.year === now.getFullYear());
    return ok(config, 200, 'Dashboard stats fetched', {
      overview: {
        totalEmployees: db.employees.length,
        activeEmployees: db.employees.filter((e) => e.employmentStatus === 'Active').length,
        inactiveEmployees: db.employees.filter((e) => e.employmentStatus !== 'Active').length,
        totalDepartments: db.departments.length,
        pendingLeaves: db.leaves.filter((l) => l.status === 'Pending').length,
        openJobs: db.jobs.filter((j) => j.status === 'Open').length,
        presentToday: db.attendance.filter((a) => a.date.startsWith(todayKey)).length,
        monthlyPayroll: {
          totalNet: curPayrolls.reduce((s, p) => s + p.netSalary, 0),
          totalGross: curPayrolls.reduce((s, p) => s + p.grossSalary, 0),
          count: curPayrolls.length,
        },
      },
      deptStats,
      upcomingHolidays: db.holidays.slice(0, 5),
      announcements: db.notifications.filter((n) => n.isAnnouncement).slice(0, 5),
      personal: currentUser.employee
        ? {
            todayAttendance: db.attendance.find((a) => a.employee === currentUser.employee._id && a.date.startsWith(todayKey)) || null,
            myPendingLeaves: db.leaves.filter((l) => l.employee === currentUser.employee._id && l.status === 'Pending').length,
          }
        : null,
      team: null,
    });
  }

  if (method === 'GET' && path === '/dashboard/reports') {
    const statusMap = {};
    db.employees.forEach((e) => {
      statusMap[e.employmentStatus] = (statusMap[e.employmentStatus] || 0) + 1;
    });
    const payMap = {};
    db.payrolls.forEach((p) => {
      if (!payMap[p.month]) payMap[p.month] = { _id: p.month, totalGross: 0, totalNet: 0, employees: 0 };
      payMap[p.month].totalGross += p.grossSalary;
      payMap[p.month].totalNet += p.netSalary;
      payMap[p.month].employees += 1;
    });
    return ok(config, 200, 'Reports fetched', {
      statusBreakdown: Object.entries(statusMap).map(([_id, count]) => ({ _id, count })),
      departmentBreakdown: db.departments.map((d) => ({
        name: d.name,
        count: db.employees.filter((e) => e.department === d._id).length,
      })),
      payrollMonthly: Object.values(payMap),
    });
  }

  if (method === 'GET' && path === '/dashboard/settings') {
    return ok(config, 200, 'Settings fetched', db.settings);
  }

  if (method === 'PUT' && path === '/dashboard/settings') {
    Object.assign(db.settings, body);
    addAudit(db, currentUser._id, 'SETTINGS_UPDATED', 'Settings');
    saveDb(db);
    return ok(config, 200, 'Settings updated', db.settings);
  }

  if (method === 'GET' && path === '/dashboard/audit-logs') {
    const list = db.auditLogs.map((l) => ({
      ...l,
      actor: db.users.find((u) => u._id === l.actor) || null,
    }));
    const { items, meta } = paginate(list, params);
    return ok(config, 200, 'Audit logs fetched', items, meta);
  }

  return ok(config, 200, 'OK', []);
};
