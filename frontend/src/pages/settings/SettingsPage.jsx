import { useEffect, useState } from 'react';
import { Plus, Shield } from 'lucide-react';
import { dashboardApi } from '../../api/dashboardApi';
import { authApi } from '../../api/authApi';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const [tab, setTab] = useState('org');
  const [settings, setSettings] = useState({
    companyName: '',
    companyEmail: '',
    workStartTime: '09:00',
    workEndTime: '18:00',
    lateThresholdMinutes: 15,
  });
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [userModal, setUserModal] = useState(false);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'HR Admin' });

  const loadData = async () => {
    try {
      const [sRes, uRes, lRes] = await Promise.all([
        dashboardApi.getSettings(),
        authApi.listUsers({ limit: 50 }),
        dashboardApi.getAuditLogs({ limit: 30 }),
      ]);
      if (sRes.data.data) setSettings(sRes.data.data);
      setUsers(uRes.data.data || []);
      setLogs(lRes.data.data || []);
    } catch {
      toast.error('Failed to load settings');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await dashboardApi.updateSettings(settings);
      toast.success('Organization settings saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await authApi.createUser(userForm);
      toast.success('User created');
      setUserModal(false);
      setUserForm({ name: '', email: '', password: '', role: 'HR Admin' });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create user');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">System Settings & Users</h1>
        </div>
        {tab === 'users' && (
          <button onClick={() => setUserModal(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Add System User
          </button>
        )}
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        {[
          { id: 'org', label: 'Organization' },
          { id: 'users', label: 'Users & Roles' },
          { id: 'audit', label: 'Audit Logs' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 ${
              tab === t.id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'org' && (
        <form onSubmit={handleSaveSettings} className="card p-6 max-w-2xl space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Company Name</label>
            <input
              type="text"
              value={settings.companyName || ''}
              onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">HR Contact Email</label>
            <input
              type="email"
              value={settings.companyEmail || ''}
              onChange={(e) => setSettings({ ...settings, companyEmail: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Work Start</label>
              <input
                type="time"
                value={settings.workStartTime || '09:00'}
                onChange={(e) => setSettings({ ...settings, workStartTime: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Work End</label>
              <input
                type="time"
                value={settings.workEndTime || '18:00'}
                onChange={(e) => setSettings({ ...settings, workEndTime: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Late Grace (min)</label>
              <input
                type="number"
                value={settings.lateThresholdMinutes ?? 15}
                onChange={(e) => setSettings({ ...settings, lateThresholdMinutes: Number(e.target.value) })}
                className="input-field"
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">
            Save Settings
          </button>
        </form>
      )}

      {tab === 'users' && (
        <div className="card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Login</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={async (e) => {
                        await authApi.updateUser(u._id, { role: e.target.value });
                        toast.success('Role updated');
                        loadData();
                      }}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                    >
                      {['Super Admin', 'HR Admin', 'Department Manager', 'Employee'].map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={u.isActive ? 'Active' : 'Terminated'} />
                  </td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(u.lastLogin)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'audit' && (
        <div className="card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Module</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((l) => (
                <tr key={l._id}>
                  <td className="px-4 py-3 text-slate-500">{formatDate(l.createdAt)}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{l.actor?.email || 'System'}</td>
                  <td className="px-4 py-3 text-slate-600">{l.module}</td>
                  <td className="px-4 py-3 font-mono text-xs text-indigo-700">{l.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={userModal} onClose={() => setUserModal(false)} title="Create System User">
        <form onSubmit={handleCreateUser} className="space-y-4">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={userForm.name}
            onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
            className="input-field"
          />
          <input
            type="email"
            required
            placeholder="Email"
            value={userForm.email}
            onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
            className="input-field"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Password (min 8 chars)"
            value={userForm.password}
            onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
            className="input-field"
          />
          <select
            value={userForm.role}
            onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
            className="input-field"
          >
            {['Super Admin', 'HR Admin', 'Department Manager', 'Employee'].map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setUserModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <Shield className="h-4 w-4" /> Create User
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
