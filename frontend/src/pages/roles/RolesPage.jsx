import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Plus, Shield, Edit, Trash2, Lock, CheckSquare } from 'lucide-react';
import { roleApi } from '../../api/roleApi';
import { PERMISSIONS_CATALOG, ROLES } from '../../auth/authHelper';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import toast from 'react-hot-toast';

const INITIAL_FORM = {
  name: '',
  description: '',
  permissions: ['dashboard.view', 'profile.view'],
};

export default function RolesPage() {
  const { user } = useSelector((state) => state.auth);
  const [roles, setRoles] = useState([]);
  const [catalog, setCatalog] = useState(PERMISSIONS_CATALOG);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN;

  const loadData = async () => {
    setLoading(true);
    try {
      const [rolesRes, permsRes] = await Promise.all([roleApi.list(), roleApi.getPermissions()]);
      setRoles(rolesRes.data.data || []);
      if (Array.isArray(permsRes.data.data) && permsRes.data.data.length > 0) {
        setCatalog(permsRes.data.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load roles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const groupedPermissions = useMemo(() => {
    const groups = {};
    for (const item of catalog) {
      if (!groups[item.module]) groups[item.module] = [];
      groups[item.module].push(item);
    }
    return groups;
  }, [catalog]);

  const permissionLabelMap = useMemo(() => {
    const map = {};
    for (const item of catalog) {
      map[item.key] = item.label;
    }
    return map;
  }, [catalog]);

  const openCreate = () => {
    setEditingRole(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (role) => {
    setEditingRole(role);
    setForm({
      name: role.name,
      description: role.description || '',
      permissions: [...(role.permissions || [])],
    });
    setModalOpen(true);
  };

  const togglePermission = (key) => {
    if (key === 'settings.manage' && !isSuperAdmin) return;
    setForm((prev) => {
      const exists = prev.permissions.includes(key);
      return {
        ...prev,
        permissions: exists ? prev.permissions.filter((p) => p !== key) : [...prev.permissions, key],
      };
    });
  };

  const toggleModule = (items) => {
    const selectableKeys = items
      .filter((i) => isSuperAdmin || i.key !== 'settings.manage')
      .map((i) => i.key);
    const allSelected = selectableKeys.every((k) => form.permissions.includes(k));
    setForm((prev) => ({
      ...prev,
      permissions: allSelected
        ? prev.permissions.filter((p) => !selectableKeys.includes(p))
        : [...new Set([...prev.permissions, ...selectableKeys])],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingRole) {
        await roleApi.update(editingRole._id, {
          name: editingRole.isSystem ? undefined : form.name,
          description: form.description,
          permissions: form.permissions,
        });
        toast.success('Role updated successfully');
      } else {
        await roleApi.create(form);
        toast.success('Role created successfully');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save role');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await roleApi.remove(deleteTarget._id);
      toast.success('Role deleted');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Roles & Permissions</h1>
          <p className="text-sm text-slate-500">
            Create custom roles and assign granular module permissions dynamically.
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Create Role
        </button>
      </div>

      {loading ? (
        <SkeletonLoader rows={5} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {roles.map((role) => {
            const isLocked =
              role.name === ROLES.SUPER_ADMIN || (!isSuperAdmin && role.name === user?.role);
            return (
              <div key={role._id} className="card p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                        <Shield className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="font-semibold text-slate-900">{role.name}</h2>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              role.isSystem
                                ? 'bg-slate-100 text-slate-600'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {role.isSystem ? 'System' : 'Custom'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {role.description || 'No description provided'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {isLocked ? (
                        <span
                          title={
                            role.name === ROLES.SUPER_ADMIN
                              ? 'Super Admin role is locked'
                              : 'You cannot edit your own role permissions'
                          }
                          className="rounded-lg p-1.5 text-slate-400"
                        >
                          <Lock className="h-4 w-4" />
                        </span>
                      ) : (
                        <>
                          <button
                            onClick={() => openEdit(role)}
                            title="Edit Permissions"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          {!role.isSystem && (
                            <button
                              onClick={() => setDeleteTarget(role)}
                              title="Delete Role"
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="pt-2">
                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Permissions ({role.permissions?.length || 0})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(role.permissions || []).map((p) => (
                        <span
                          key={p}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {permissionLabelMap[p] || p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Role Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRole ? `Edit Role: ${editingRole.name}` : 'Create New Role'}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Role Name</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={50}
                disabled={editingRole?.isSystem}
                placeholder="e.g. Payroll Officer"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Description</label>
              <input
                type="text"
                maxLength={250}
                placeholder="Short summary of role responsibilities"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Assign Permissions ({form.permissions.length} selected)
              </p>
              <button
                type="button"
                onClick={() => {
                  const allowed = catalog
                    .filter((c) => isSuperAdmin || c.key !== 'settings.manage')
                    .map((c) => c.key);
                  const allChecked = allowed.every((k) => form.permissions.includes(k));
                  setForm((prev) => ({ ...prev, permissions: allChecked ? [] : allowed }));
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <CheckSquare className="h-3.5 w-3.5" /> Toggle All
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100">
              {Object.entries(groupedPermissions).map(([moduleName, items]) => (
                <div key={moduleName} className="p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                      {moduleName}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleModule(items)}
                      className="text-[11px] font-medium text-indigo-600 hover:underline"
                    >
                      Toggle {moduleName}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {items.map((item) => {
                      const disabled = item.key === 'settings.manage' && !isSuperAdmin;
                      const checked = form.permissions.includes(item.key);
                      return (
                        <label
                          key={item.key}
                          className={`flex items-center gap-2 rounded-md border px-2.5 py-2 text-xs transition ${
                            checked
                              ? 'border-indigo-200 bg-indigo-50/70 text-indigo-900'
                              : 'border-slate-200 bg-white text-slate-700'
                          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-slate-50'}`}
                        >
                          <input
                            type="checkbox"
                            disabled={disabled}
                            checked={checked}
                            onChange={() => togglePermission(item.key)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-medium truncate">{item.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editingRole ? 'Save Permissions' : 'Create Role'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Role"
        message={`Are you sure you want to delete the "${deleteTarget?.name}" role?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
