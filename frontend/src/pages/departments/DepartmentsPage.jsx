import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Trash2, Edit, Building2 } from 'lucide-react';
import { fetchDepartments, fetchDesignations } from '../../features/departments/departmentSlice';
import { fetchEmployees } from '../../features/employees/employeeSlice';
import { departmentApi } from '../../api/departmentApi';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { ROLES } from '../../auth/authHelper';
import toast from 'react-hot-toast';

export default function DepartmentsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items: departments, designations } = useSelector((state) => state.departments);
  const { items: employees } = useSelector((state) => state.employees);

  const [tab, setTab] = useState('departments');
  const [deptModal, setDeptModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [deptForm, setDeptForm] = useState({ name: '', code: '', description: '', manager: '' });

  const [desigModal, setDesigModal] = useState(false);
  const [desigForm, setDesigForm] = useState({ title: '', department: '', level: 'Mid' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const canManage = user?.role === ROLES.SUPER_ADMIN || user?.role === ROLES.HR_ADMIN;

  useEffect(() => {
    dispatch(fetchDepartments({}));
    dispatch(fetchDesignations({}));
    dispatch(fetchEmployees({ limit: 100 }));
  }, [dispatch]);

  const handleSaveDept = async (e) => {
    e.preventDefault();
    try {
      if (editingDept) {
        await departmentApi.update(editingDept._id, deptForm);
        toast.success('Department updated');
      } else {
        await departmentApi.create(deptForm);
        toast.success('Department created');
      }
      setDeptModal(false);
      dispatch(fetchDepartments({}));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleSaveDesig = async (e) => {
    e.preventDefault();
    try {
      await departmentApi.createDesignation(desigForm);
      toast.success('Designation created');
      setDesigModal(false);
      setDesigForm({ title: '', department: '', level: 'Mid' });
      dispatch(fetchDesignations({}));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'dept') {
        await departmentApi.remove(deleteTarget.id);
        dispatch(fetchDepartments({}));
      } else {
        await departmentApi.removeDesignation(deleteTarget.id);
        dispatch(fetchDesignations({}));
      }
      toast.success('Deleted successfully');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Departments & Designations</h1>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <button
              onClick={() => {
                setEditingDept(null);
                setDeptForm({ name: '', code: '', description: '', manager: '' });
                setDeptModal(true);
              }}
              className="btn-primary"
            >
              <Plus className="h-4 w-4" /> Add Department
            </button>
            <button onClick={() => setDesigModal(true)} className="btn-secondary">
              <Plus className="h-4 w-4" /> Add Designation
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        {['departments', 'designations'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition ${tab === t
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'departments' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {departments.map((d) => (
            <div key={d._id} className="card p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{d.name}</h3>
                      <span className="text-xs font-mono text-slate-500">{d.code}</span>
                    </div>
                  </div>
                  {canManage && (
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          setEditingDept(d);
                          setDeptForm({
                            name: d.name,
                            code: d.code,
                            description: d.description || '',
                            manager: d.manager?._id || '',
                          });
                          setDeptModal(true);
                        }}
                        className="p-1.5 text-slate-400 hover:text-indigo-600"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget({ type: 'dept', id: d._id, name: d.name })}
                        className="p-1.5 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
                {d.description && <p className="mt-3 text-xs text-slate-600">{d.description}</p>}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>
                  Manager: <strong className="text-slate-800">{d.manager ? `${d.manager.firstName} ${d.manager.lastName}` : 'Unassigned'}</strong>
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                  {d.employeeCount} staff
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Level</th>
                {canManage && <th className="px-4 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {designations.map((des) => (
                <tr key={des._id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{des.title}</td>
                  <td className="px-4 py-3 text-slate-600">{des.department?.name || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{des.level}</td>
                  {canManage && (
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setDeleteTarget({ type: 'desig', id: des._id, name: des.title })}
                        className="p-1.5 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={deptModal} onClose={() => setDeptModal(false)} title={editingDept ? 'Edit Department' : 'Create Department'}>
        <form onSubmit={handleSaveDept} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Department Name</label>
            <input
              type="text"
              required
              value={deptForm.name}
              onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Code</label>
            <input
              type="text"
              required
              value={deptForm.code}
              onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value.toUpperCase() })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Department Manager</label>
            <select
              value={deptForm.manager}
              onChange={(e) => setDeptForm({ ...deptForm, manager: e.target.value })}
              className="input-field"
            >
              <option value="">None</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.firstName} {emp.lastName} ({emp.employeeId})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Description</label>
            <textarea
              rows={3}
              value={deptForm.description}
              onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDeptModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={desigModal} onClose={() => setDesigModal(false)} title="Create Designation">
        <form onSubmit={handleSaveDesig} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Title</label>
            <input
              type="text"
              required
              value={desigForm.title}
              onChange={(e) => setDesigForm({ ...desigForm, title: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Department</label>
            <select
              required
              value={desigForm.department}
              onChange={(e) => setDesigForm({ ...desigForm, department: e.target.value })}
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
            <label className="mb-1 block text-xs font-semibold text-slate-600">Level</label>
            <select
              value={desigForm.level}
              onChange={(e) => setDesigForm({ ...desigForm, level: e.target.value })}
              className="input-field"
            >
              {['Junior', 'Mid', 'Senior', 'Lead', 'Manager', 'Director'].map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDesigModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Confirm Delete"
        message={`Delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
