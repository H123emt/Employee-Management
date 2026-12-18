import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Clock, CheckCircle2, LogOut, Plus } from 'lucide-react';
import { fetchAttendanceList, fetchTodayAttendance } from '../../features/attendance/attendanceSlice';
import { fetchEmployees } from '../../features/employees/employeeSlice';
import { attendanceApi } from '../../api/attendanceApi';
import StatusBadge from '../../components/common/StatusBadge';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import { formatDate, formatTime } from '../../utils/formatters';
import { ROLES } from '../../auth/authHelper';
import toast from 'react-hot-toast';

export default function AttendancePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { today, items, meta, loading } = useSelector((state) => state.attendance);
  const { items: employees } = useSelector((state) => state.employees);

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState('logs');
  const [report, setReport] = useState([]);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualForm, setManualForm] = useState({
    employee: '',
    date: now.toISOString().split('T')[0],
    status: 'Present',
    notes: '',
  });

  const canManage = user?.role === ROLES.SUPER_ADMIN || user?.role === ROLES.HR_ADMIN;
  const canReport = canManage || user?.role === ROLES.DEPARTMENT_MANAGER;

  useEffect(() => {
    dispatch(fetchTodayAttendance());
    if (canManage) dispatch(fetchEmployees({ limit: 100 }));
  }, [dispatch, canManage]);

  useEffect(() => {
    dispatch(fetchAttendanceList({ month, year, page, limit: 10 }));
    if (tab === 'report' && canReport) {
      attendanceApi.getMonthlyReport({ month, year }).then((res) => setReport(res.data.data));
    }
  }, [dispatch, month, year, page, tab, canReport]);

  const handleCheckIn = async (status = 'Present') => {
    try {
      await attendanceApi.checkIn({ status });
      toast.success('Checked in successfully');
      dispatch(fetchTodayAttendance());
      dispatch(fetchAttendanceList({ month, year, page, limit: 10 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    try {
      await attendanceApi.checkOut();
      toast.success('Checked out successfully');
      dispatch(fetchTodayAttendance());
      dispatch(fetchAttendanceList({ month, year, page, limit: 10 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    try {
      await attendanceApi.markManual(manualForm);
      toast.success('Attendance saved');
      setManualOpen(false);
      dispatch(fetchAttendanceList({ month, year, page, limit: 10 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save attendance');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Attendance</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user?.employee && (
            <>
              {!today?.checkIn ? (
                <>
                  <button onClick={() => handleCheckIn('Present')} className="btn-primary">
                    <CheckCircle2 className="h-4 w-4" /> Check In
                  </button>
                  <button onClick={() => handleCheckIn('Work From Home')} className="btn-secondary">
                    Check In (WFH)
                  </button>
                </>
              ) : !today?.checkOut ? (
                <button onClick={handleCheckOut} className="btn-danger">
                  <LogOut className="h-4 w-4" /> Check Out ({formatTime(today.checkIn)})
                </button>
              ) : (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                  <Clock className="h-4 w-4" /> Today: {today.workingHours} hrs
                </div>
              )}
            </>
          )}
          {canManage && (
            <button onClick={() => setManualOpen(true)} className="btn-secondary">
              <Plus className="h-4 w-4" /> Mark Attendance
            </button>
          )}
        </div>
      </div>

      {/* Filters & Tabs */}
      <div className="card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => setTab('logs')}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${tab === 'logs' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
          >
            Daily Logs
          </button>
          {canReport && (
            <button
              onClick={() => setTab('report')}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${tab === 'report' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                }`}
            >
              Monthly Summary
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="input-field w-32">
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                {new Date(2026, m - 1, 1).toLocaleString('en-US', { month: 'long' })}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="input-field w-24"
          />
        </div>
      </div>

      {tab === 'logs' ? (
        <div className="card overflow-hidden">
          {loading ? (
            <SkeletonLoader rows={5} />
          ) : items.length === 0 ? (
            <EmptyState title="No attendance logs" description="No attendance records found for this period." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Check In</th>
                    <th className="px-4 py-3">Check Out</th>
                    <th className="px-4 py-3">Hours</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Flags</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((r) => (
                    <tr key={r._id}>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {r.employee?.firstName} {r.employee?.lastName}
                        <span className="ml-1.5 text-xs text-slate-400">{r.employee?.employeeId}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{formatDate(r.date)}</td>
                      <td className="px-4 py-3 text-slate-600">{formatTime(r.checkIn)}</td>
                      <td className="px-4 py-3 text-slate-600">{formatTime(r.checkOut)}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">{r.workingHours || 0}h</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="px-4 py-3 space-x-1">
                        {r.isLate && (
                          <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                            Late
                          </span>
                        )}
                        {r.isEarlyDeparture && (
                          <span className="rounded bg-rose-100 px-2 py-0.5 text-[11px] font-medium text-rose-800">
                            Early Out
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination meta={meta} onPageChange={setPage} />
        </div>
      ) : (
        <div className="card overflow-hidden">
          {report.length === 0 ? (
            <EmptyState title="No summary data" />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Present</th>
                  <th className="px-4 py-3">Half-Days</th>
                  <th className="px-4 py-3">Absent</th>
                  <th className="px-4 py-3">Late Arrivals</th>
                  <th className="px-4 py-3">Total Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.map((row) => (
                  <tr key={row._id}>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {row.name} <span className="text-xs text-slate-400">({row.employeeId})</span>
                    </td>
                    <td className="px-4 py-3 text-emerald-700 font-medium">{row.presentDays}</td>
                    <td className="px-4 py-3">{row.halfDays}</td>
                    <td className="px-4 py-3 text-rose-600">{row.absentDays}</td>
                    <td className="px-4 py-3 text-amber-600">{row.lateCount}</td>
                    <td className="px-4 py-3 font-semibold">{row.totalHours}h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <Modal isOpen={manualOpen} onClose={() => setManualOpen(false)} title="Mark Attendance Manually">
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Employee</label>
            <select
              required
              value={manualForm.employee}
              onChange={(e) => setManualForm({ ...manualForm, employee: e.target.value })}
              className="input-field"
            >
              <option value="">Select Employee</option>
              {employees.map((e) => (
                <option key={e._id} value={e._id}>
                  {e.firstName} {e.lastName} ({e.employeeId})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Date</label>
            <input
              type="date"
              required
              value={manualForm.date}
              onChange={(e) => setManualForm({ ...manualForm, date: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Status</label>
            <select
              value={manualForm.status}
              onChange={(e) => setManualForm({ ...manualForm, status: e.target.value })}
              className="input-field"
            >
              {['Present', 'Absent', 'Half-Day', 'Work From Home'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Notes</label>
            <input
              type="text"
              value={manualForm.notes}
              onChange={(e) => setManualForm({ ...manualForm, notes: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setManualOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
