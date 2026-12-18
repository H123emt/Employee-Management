import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Check, X, Calendar, Trash2 } from 'lucide-react';
import { fetchLeaveRequests, fetchLeaveBalance, fetchHolidays } from '../../features/leaves/leaveSlice';
import { fetchEmployees } from '../../features/employees/employeeSlice';
import { leaveApi } from '../../api/leaveApi';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import { formatDate } from '../../utils/formatters';
import { ROLES } from '../../auth/authHelper';
import toast from 'react-hot-toast';

export default function LeavesPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items: requests, meta, balance, holidays, loading } = useSelector((state) => state.leaves);
  const { items: employees } = useSelector((state) => state.employees);

  const [tab, setTab] = useState('requests');
  const [page, setPage] = useState(1);
  const [applyOpen, setApplyOpen] = useState(false);
  const [form, setForm] = useState({ employee: '', leaveType: 'Casual', startDate: '', endDate: '', reason: '' });

  const [holidayOpen, setHolidayOpen] = useState(false);
  const [holidayForm, setHolidayForm] = useState({ name: '', date: '', type: 'Public' });

  const canApprove =
    user?.role === ROLES.SUPER_ADMIN ||
    user?.role === ROLES.HR_ADMIN ||
    user?.role === ROLES.DEPARTMENT_MANAGER;
  const canManageHolidays = user?.role === ROLES.SUPER_ADMIN || user?.role === ROLES.HR_ADMIN;

  useEffect(() => {
    dispatch(fetchLeaveRequests({ page, limit: 10 }));
    if (user?.employee) dispatch(fetchLeaveBalance());
    if (canManageHolidays) dispatch(fetchEmployees({ limit: 100 }));
    dispatch(fetchHolidays({ year: new Date().getFullYear() }));
  }, [dispatch, page, user?.employee, canManageHolidays]);

  const handleApply = async (e) => {
    e.preventDefault();
    try {
      await leaveApi.apply(form);
      toast.success('Leave application submitted');
      setApplyOpen(false);
      setForm({ employee: '', leaveType: 'Casual', startDate: '', endDate: '', reason: '' });
      dispatch(fetchLeaveRequests({ page, limit: 10 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Application failed');
    }
  };

  const handleReview = async (id, decision) => {
    try {
      await leaveApi.review(id, { decision });
      toast.success(`Leave ${decision}`);
      dispatch(fetchLeaveRequests({ page, limit: 10 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleCancel = async (id) => {
    try {
      await leaveApi.cancel(id);
      toast.success('Leave request cancelled');
      dispatch(fetchLeaveRequests({ page, limit: 10 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
    }
  };

  const handleAddHoliday = async (e) => {
    e.preventDefault();
    try {
      await leaveApi.createHoliday(holidayForm);
      toast.success('Holiday added');
      setHolidayOpen(false);
      setHolidayForm({ name: '', date: '', type: 'Public' });
      dispatch(fetchHolidays({ year: new Date().getFullYear() }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add holiday');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leave Management</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setApplyOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Apply Leave
          </button>
          {canManageHolidays && (
            <button onClick={() => setHolidayOpen(true)} className="btn-secondary">
              <Calendar className="h-4 w-4" /> Add Holiday
            </button>
          )}
        </div>
      </div>

      {/* Leave Balance Cards */}
      {balance && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: 'Casual Leave', data: balance.casual, color: 'text-indigo-600' },
            { label: 'Sick Leave', data: balance.sick, color: 'text-rose-600' },
            { label: 'Earned Leave', data: balance.earned, color: 'text-emerald-600' },
          ].map((b) => (
            <div key={b.label} className="card p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">{b.label}</p>
              <p className={`mt-2 text-2xl font-bold ${b.color}`}>
                {(b.data?.total || 0) - (b.data?.used || 0)}{' '}
                <span className="text-sm font-normal text-slate-400">/ {b.data?.total || 0} days left</span>
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        {[
          { id: 'requests', label: 'Leave Requests' },
          { id: 'holidays', label: 'Holiday Calendar' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition ${
              tab === t.id
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'requests' ? (
        <div className="card overflow-hidden">
          {loading ? (
            <SkeletonLoader rows={5} />
          ) : requests.length === 0 ? (
            <EmptyState title="No leave requests" description="No leave applications found." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Dates</th>
                    <th className="px-4 py-3">Days</th>
                    <th className="px-4 py-3">Reason</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requests.map((r) => {
                    const isOwn = String(r.employee?._id) === String(user?.employee?._id);
                    const isReviewable = r.status === 'Pending' || r.status === 'Manager Approved';
                    return (
                      <tr key={r._id}>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {r.employee?.firstName} {r.employee?.lastName}
                        </td>
                        <td className="px-4 py-3 text-slate-600">{r.leaveType}</td>
                        <td className="px-4 py-3 text-slate-600">
                          {formatDate(r.startDate)} – {formatDate(r.endDate)}
                        </td>
                        <td className="px-4 py-3 font-medium">{r.totalDays}</td>
                        <td className="px-4 py-3 max-w-xs truncate text-slate-500">{r.reason}</td>
                        <td className="px-4 py-3">
                          <StatusBadge status={r.status} />
                        </td>
                        <td className="px-4 py-3 text-right space-x-1">
                          {canApprove && !isOwn && isReviewable && (
                            <>
                              <button
                                onClick={() => handleReview(r._id, 'Approved')}
                                title="Approve"
                                className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleReview(r._id, 'Rejected')}
                                title="Reject"
                                className="rounded-lg bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          {isOwn && r.status === 'Pending' && (
                            <button
                              onClick={() => handleCancel(r._id)}
                              className="text-xs font-medium text-rose-600 hover:underline"
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <Pagination meta={meta} onPageChange={setPage} />
        </div>
      ) : (
        <div className="card overflow-hidden">
          {holidays.length === 0 ? (
            <EmptyState title="No holidays listed" />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Holiday</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Type</th>
                  {canManageHolidays && <th className="px-4 py-3 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {holidays.map((h) => (
                  <tr key={h._id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{h.name}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(h.date)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={h.type} />
                    </td>
                    {canManageHolidays && (
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={async () => {
                            await leaveApi.deleteHoliday(h._id);
                            dispatch(fetchHolidays({ year: new Date().getFullYear() }));
                            toast.success('Holiday removed');
                          }}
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
          )}
        </div>
      )}

      <Modal isOpen={applyOpen} onClose={() => setApplyOpen(false)} title="Apply for Leave">
        <form onSubmit={handleApply} className="space-y-4">
          {canManageHolidays && !user?.employee && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Employee</label>
              <select
                required
                value={form.employee}
                onChange={(e) => setForm({ ...form, employee: e.target.value })}
                className="input-field"
              >
                <option value="">Select Employee</option>
                {employees.map((emp) => (
                  <option key={emp._id} value={emp._id}>
                    {emp.firstName} {emp.lastName} ({emp.employeeId})
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Leave Type</label>
            <select
              value={form.leaveType}
              onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
              className="input-field"
            >
              <option value="Casual">Casual</option>
              <option value="Sick">Sick</option>
              <option value="Earned">Earned</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Start Date</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">End Date</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Reason</label>
            <textarea
              rows={3}
              required
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setApplyOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Submit Application
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={holidayOpen} onClose={() => setHolidayOpen(false)} title="Add Holiday">
        <form onSubmit={handleAddHoliday} className="space-y-4">
          <input
            type="text"
            required
            placeholder="Holiday Name"
            value={holidayForm.name}
            onChange={(e) => setHolidayForm({ ...holidayForm, name: e.target.value })}
            className="input-field"
          />
          <input
            type="date"
            required
            value={holidayForm.date}
            onChange={(e) => setHolidayForm({ ...holidayForm, date: e.target.value })}
            className="input-field"
          />
          <select
            value={holidayForm.type}
            onChange={(e) => setHolidayForm({ ...holidayForm, type: e.target.value })}
            className="input-field"
          >
            <option value="Public">Public</option>
            <option value="Company">Company</option>
            <option value="Optional">Optional</option>
          </select>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setHolidayOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add Holiday
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
