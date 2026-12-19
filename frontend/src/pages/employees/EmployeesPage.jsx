import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Search, Trash2, Edit, Upload, FileText, Eye, EyeOff } from 'lucide-react';
import { fetchEmployees, createEmployee, updateEmployee, deleteEmployee } from '../../redux/employees/employeeSlice';
import { fetchDepartments, fetchDesignations } from '../../redux/departments/departmentSlice';
import { employeeApi } from '../../api/employeeApi';
import { roleApi } from '../../api/roleApi';
import { getFileUrl } from '../../api/api';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import StatusBadge from '../../components/common/StatusBadge';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import { formatDate, getInitials } from '../../utils/formatters';
import { ROLES } from '../../auth/authHelper';
import toast from 'react-hot-toast';

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  department: '',
  designation: '',
  employmentType: 'Full-Time',
  employmentStatus: 'Active',
  joiningDate: new Date().toISOString().split('T')[0],
  createAccount: true,
  password: '',
  role: 'Employee',
  bankDetails: {
    bankName: '',
    accountHolderName: '',
    accountNumber: '',
    ifscCode: '',
    branchName: '',
  },
  systemNumber: '',
  systemPassword: '',
};

export default function EmployeesPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items: employees, meta, loading } = useSelector((state) => state.employees);
  const { items: departments, designations } = useSelector((state) => state.departments);

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [docModalEmp, setDocModalEmp] = useState(null);
  const [docTitle, setDocTitle] = useState('');
  const [docFile, setDocFile] = useState(null);
  const [showSystemPassword, setShowSystemPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [availableRoles, setAvailableRoles] = useState(['Employee', 'Department Manager', 'HR Admin']);

  const canManage = user?.role === ROLES.SUPER_ADMIN || user?.role === ROLES.HR_ADMIN;

  useEffect(() => {
    dispatch(fetchEmployees({ search, department: deptFilter, status: statusFilter, page, limit: 10 }));
  }, [dispatch, search, deptFilter, statusFilter, page]);

  useEffect(() => {
    dispatch(fetchDepartments({}));
    dispatch(fetchDesignations({}));
    if (canManage) {
      roleApi
        .list()
        .then((res) => {
          const list = (res.data.data || [])
            .filter((r) => r.isActive !== false && (user?.role === ROLES.SUPER_ADMIN || r.name !== ROLES.SUPER_ADMIN))
            .map((r) => r.name);
          if (list.length > 0) setAvailableRoles(list);
        })
        .catch(() => {});
    }
  }, [dispatch, canManage, user?.role]);

  const openCreate = () => {
    setEditingEmp(null);
    setForm(INITIAL_FORM);
    setShowSystemPassword(false);
    setShowLoginPassword(false);
    setModalOpen(true);
  };

  const openEdit = (emp) => {
    setEditingEmp(emp);
    setForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      phone: emp.phone || '',
      department: emp.department?._id || '',
      designation: emp.designation?._id || '',
      employmentType: emp.employmentType || 'Full-Time',
      employmentStatus: emp.employmentStatus || 'Active',
      joiningDate: emp.joiningDate ? emp.joiningDate.split('T')[0] : '',
      createAccount: !emp.user,
      password: emp.accountPassword || '',
      role: emp.user?.role || 'Employee',
      bankDetails: {
        bankName: emp.bankDetails?.bankName || '',
        accountHolderName: emp.bankDetails?.accountHolderName || '',
        accountNumber: emp.bankDetails?.accountNumber || '',
        ifscCode: emp.bankDetails?.ifscCode || '',
        branchName: emp.bankDetails?.branchName || '',
      },
      systemNumber: emp.systemNumber || '',
      systemPassword: emp.systemPassword || '',
    });
    setShowSystemPassword(false);
    setShowLoginPassword(false);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingEmp) {
      const res = await dispatch(updateEmployee({ id: editingEmp._id, data: form }));
      if (updateEmployee.fulfilled.match(res)) {
        toast.success('Employee updated');
        setModalOpen(false);
      } else {
        toast.error(res.payload || 'Update failed');
      }
    } else {
      const res = await dispatch(createEmployee(form));
      if (createEmployee.fulfilled.match(res)) {
        toast.success('Employee created');
        setModalOpen(false);
      } else {
        toast.error(res.payload || 'Creation failed');
      }
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await dispatch(deleteEmployee(deleteTarget._id));
    if (deleteEmployee.fulfilled.match(res)) {
      toast.success('Employee deleted');
      setDeleteTarget(null);
    } else {
      toast.error(res.payload || 'Delete failed');
    }
  };

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    if (!docFile || !docModalEmp) return;
    const fd = new FormData();
    fd.append('title', docTitle || docFile.name);
    fd.append('document', docFile);
    try {
      await employeeApi.uploadDocument(docModalEmp._id, fd);
      toast.success('Document uploaded');
      setDocModalEmp(null);
      setDocTitle('');
      setDocFile(null);
      dispatch(fetchEmployees({ search, department: deptFilter, status: statusFilter, page, limit: 10 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {user?.role === ROLES.DEPARTMENT_MANAGER ? 'My Team' : 'Employees'}
          </h1>
        </div>
        {canManage && (
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" /> Add Employee
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, or ID..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setPage(1);
            }}
            className="input-field"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="input-field"
          >
            <option value="">All Statuses</option>
            {['Active', 'Probation', 'On Leave', 'Resigned', 'Terminated'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <SkeletonLoader rows={6} />
        ) : employees.length === 0 ? (
          <EmptyState title="No employees found" description="Try changing your search or add a new employee." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Designation</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Status</th>
                  {canManage && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map((emp) => (
                  <tr key={emp._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {emp.photoUrl ? (
                          <img
                            src={getFileUrl(emp.photoUrl)}
                            alt={emp.firstName}
                            className="h-9 w-9 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                            {getInitials(`${emp.firstName} ${emp.lastName}`)}
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-slate-900">
                            {emp.firstName} {emp.lastName}
                          </p>
                          <p className="text-xs text-slate-500">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{emp.employeeId}</td>
                    <td className="px-4 py-3 text-slate-600">{emp.department?.name || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{emp.designation?.title || '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(emp.joiningDate)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={emp.employmentStatus} />
                    </td>
                    {canManage && (
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => setDocModalEmp(emp)}
                            title="Upload Document"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                          >
                            <FileText className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openEdit(emp)}
                            title="Edit"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(emp)}
                            title="Delete"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination meta={meta} onPageChange={setPage} />
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEmp ? 'Edit Employee' : 'Add New Employee'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">First Name</label>
            <input
              type="text"
              required
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Last Name</label>
            <input
              type="text"
              required
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Work Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Department</label>
            <select
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="input-field"
            >
              <option value="">Select Department</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Designation</label>
            <select
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              className="input-field"
            >
              <option value="">Select Designation</option>
              {designations
                .filter((des) => !form.department || des.department?._id === form.department)
                .map((des) => (
                  <option key={des._id} value={des._id}>
                    {des.title}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Joining Date</label>
            <input
              type="date"
              required
              value={form.joiningDate}
              onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Status</label>
            <select
              value={form.employmentStatus}
              onChange={(e) => setForm({ ...form, employmentStatus: e.target.value })}
              className="input-field"
            >
              {['Active', 'Probation', 'On Leave', 'Resigned', 'Terminated'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Bank Details */}
          <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Bank Details</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Bank Name</label>
                <input
                  type="text"
                  placeholder="e.g. HDFC Bank"
                  value={form.bankDetails.bankName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      bankDetails: { ...form.bankDetails, bankName: e.target.value },
                    })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Account Holder Name</label>
                <input
                  type="text"
                  placeholder="Name as per bank account"
                  value={form.bankDetails.accountHolderName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      bankDetails: { ...form.bankDetails, accountHolderName: e.target.value },
                    })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Account Number</label>
                <input
                  type="text"
                  placeholder="Bank account number"
                  value={form.bankDetails.accountNumber}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      bankDetails: { ...form.bankDetails, accountNumber: e.target.value },
                    })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">IFSC / Routing Code</label>
                <input
                  type="text"
                  placeholder="e.g. HDFC0001234"
                  value={form.bankDetails.ifscCode}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      bankDetails: { ...form.bankDetails, ifscCode: e.target.value.toUpperCase() },
                    })
                  }
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-600">Branch Name</label>
                <input
                  type="text"
                  placeholder="Branch location"
                  value={form.bankDetails.branchName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      bankDetails: { ...form.bankDetails, branchName: e.target.value },
                    })
                  }
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* System Credentials */}
          <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">System Credentials</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">System Number</label>
                <input
                  type="text"
                  placeholder="e.g. SYS-001"
                  value={form.systemNumber}
                  onChange={(e) => setForm({ ...form, systemNumber: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">System Password</label>
                <div className="relative">
                  <input
                    type={showSystemPassword ? 'text' : 'password'}
                    placeholder="System login password"
                    value={form.systemPassword}
                    onChange={(e) => setForm({ ...form, systemPassword: e.target.value })}
                    className="input-field pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSystemPassword((prev) => !prev)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    title={showSystemPassword ? 'Hide password' : 'Show password'}
                  >
                    {showSystemPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-3">
            {(!editingEmp || !editingEmp.user) ? (
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.createAccount}
                  onChange={(e) => setForm({ ...form, createAccount: e.target.checked })}
                />
                Create login account for this employee
              </label>
            ) : (
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Login Account & Password (HR / Super Admin)
              </p>
            )}
            {(editingEmp?.user || form.createAccount) && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="relative">
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required={!editingEmp?.user && form.createAccount}
                    minLength={8}
                    placeholder={
                      editingEmp?.user
                        ? 'Login password (min 8 chars to update)'
                        : 'Initial password (min 8 chars)'
                    }
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="input-field pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    title={showLoginPassword ? 'Hide password' : 'Show password'}
                  >
                    {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="input-field"
                >
                  {availableRoles.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingEmp ? 'Save Changes' : 'Create Employee'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Document Upload Modal */}
      <Modal
        isOpen={Boolean(docModalEmp)}
        onClose={() => setDocModalEmp(null)}
        title={`Documents - ${docModalEmp?.firstName} ${docModalEmp?.lastName}`}
      >
        <div className="space-y-4">
          {docModalEmp?.documents?.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase text-slate-500">Uploaded Documents</p>
              {docModalEmp.documents.map((d) => (
                <a
                  key={d._id}
                  href={getFileUrl(d.fileUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm text-indigo-600 hover:bg-slate-50"
                >
                  <span>{d.title}</span>
                  <span className="text-xs text-slate-400">{formatDate(d.uploadedAt)}</span>
                </a>
              ))}
            </div>
          )}
          <form onSubmit={handleUploadDoc} className="space-y-3 border-t border-slate-200 pt-4">
            <input
              type="text"
              placeholder="Document title"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="input-field"
              required
            />
            <input
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              onChange={(e) => setDocFile(e.target.files[0])}
              className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-indigo-700"
              required
            />
            <button type="submit" className="btn-primary w-full">
              <Upload className="h-4 w-4" /> Upload Document
            </button>
          </form>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Employee"
        message={`Are you sure you want to delete ${deleteTarget?.firstName} ${deleteTarget?.lastName}?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
