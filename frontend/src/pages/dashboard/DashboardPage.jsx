import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Users, Building2, CalendarDays, Briefcase, Clock, Wallet, Megaphone, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { dashboardApi } from '../../api/dashboardApi';
import { attendanceApi } from '../../api/attendanceApi';
import { notificationApi } from '../../api/notificationApi';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { ROLES } from '../../auth/authHelper';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { user } = useSelector((state) => state.auth);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [announcementOpen, setAnnouncementOpen] = useState(false);
  const [annForm, setAnnForm] = useState({ title: '', message: '' });

  const loadStats = async () => {
    try {
      const res = await dashboardApi.getStats();
      setStats(res.data.data);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleCheckIn = async (status = 'Present') => {
    try {
      await attendanceApi.checkIn({ status });
      toast.success('Checked in successfully');
      loadStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    try {
      await attendanceApi.checkOut();
      toast.success('Checked out successfully');
      loadStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    }
  };

  const handlePublishAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await notificationApi.createAnnouncement(annForm);
      toast.success('Announcement published');
      setAnnForm({ title: '', message: '' });
      setAnnouncementOpen(false);
      loadStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish announcement');
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="card h-28 animate-pulse bg-slate-100" />
        ))}
      </div>
    );
  }

  const isAdminOrHR = user?.role === ROLES.SUPER_ADMIN || user?.role === ROLES.HR_ADMIN;
  const isManager = user?.role === ROLES.DEPARTMENT_MANAGER;
  const overview = stats?.overview || {};
  const todayAtt = stats?.personal?.todayAttendance;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user?.employee && (
            <>
              {!todayAtt?.checkIn ? (
                <>
                  <button onClick={() => handleCheckIn('Present')} className="btn-primary">
                    <Clock className="h-4 w-4" /> Check In
                  </button>
                  <button onClick={() => handleCheckIn('Work From Home')} className="btn-secondary">
                    Check In (WFH)
                  </button>
                </>
              ) : !todayAtt?.checkOut ? (
                <button onClick={handleCheckOut} className="btn-danger">
                  <Clock className="h-4 w-4" /> Check Out ({formatTime(todayAtt.checkIn)})
                </button>
              ) : (
                <span className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 border border-emerald-200">
                  Completed Today ({todayAtt.workingHours} hrs)
                </span>
              )}
            </>
          )}

          {isAdminOrHR && (
            <button onClick={() => setAnnouncementOpen(true)} className="btn-secondary">
              <Megaphone className="h-4 w-4" /> Post Announcement
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      {isAdminOrHR && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Employees"
            value={overview.totalEmployees ?? 0}
            subtitle={`${overview.activeEmployees ?? 0} active`}
            icon={Users}
            color="indigo"
          />
          <StatCard
            title="Present Today"
            value={overview.presentToday ?? 0}
            subtitle={`${overview.totalDepartments ?? 0} departments`}
            icon={Clock}
            color="emerald"
          />
          <StatCard
            title="Pending Leaves"
            value={overview.pendingLeaves ?? 0}
            subtitle="Awaiting approval"
            icon={CalendarDays}
            color="amber"
          />
          <StatCard
            title="Monthly Payroll"
            value={formatCurrency(overview.monthlyPayroll?.totalNet || 0)}
            subtitle={`${overview.openJobs ?? 0} open jobs`}
            icon={Wallet}
            color="sky"
          />
        </div>
      )}

      {isManager && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard title="Team Members" value={stats?.team?.teamCount ?? 0} icon={Users} color="indigo" />
          <StatCard title="Team Present Today" value={stats?.team?.teamPresentToday ?? 0} icon={Clock} color="emerald" />
          <StatCard title="Pending Team Leaves" value={stats?.team?.teamPendingLeaves ?? 0} icon={CalendarDays} color="amber" />
        </div>
      )}

      {user?.role === ROLES.EMPLOYEE && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Today's Status"
            value={todayAtt ? todayAtt.status : 'Not Checked In'}
            subtitle={todayAtt?.checkIn ? `In: ${formatTime(todayAtt.checkIn)}` : 'Click Check In above'}
            icon={Clock}
            color="indigo"
          />
          <StatCard
            title="My Pending Leaves"
            value={stats?.personal?.myPendingLeaves ?? 0}
            icon={CalendarDays}
            color="amber"
          />
          <StatCard
            title="Upcoming Holidays"
            value={stats?.upcomingHolidays?.length ?? 0}
            icon={Calendar}
            color="emerald"
          />
        </div>
      )}

      {/* Charts & Feeds */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {isAdminOrHR && (
          <div className="card p-5 lg:col-span-2">
            <h3 className="mb-4 text-base font-semibold text-slate-900">Department Headcount</h3>
            {stats?.deptStats?.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.deptStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="py-12 text-center text-sm text-slate-500">No department data available yet.</p>
            )}
          </div>
        )}

        <div className={`card p-5 ${!isAdminOrHR ? 'lg:col-span-2' : ''}`}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Company Announcements</h3>
            <Megaphone className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="space-y-3">
            {stats?.announcements?.length ? (
              stats.announcements.map((a) => (
                <div key={a._id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-900">{a.title}</p>
                    <span className="text-[11px] text-slate-400">{formatDate(a.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{a.message}</p>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-slate-500">No announcements yet.</p>
            )}
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Upcoming Holidays</h3>
            <Calendar className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="space-y-3">
            {stats?.upcomingHolidays?.length ? (
              stats.upcomingHolidays.map((h) => (
                <div key={h._id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{h.name}</p>
                    <p className="text-xs text-slate-500">{formatDate(h.date)}</p>
                  </div>
                  <StatusBadge status={h.type} />
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-slate-500">No upcoming holidays scheduled.</p>
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={announcementOpen} onClose={() => setAnnouncementOpen(false)} title="Post Company Announcement">
        <form onSubmit={handlePublishAnnouncement} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Title</label>
            <input
              type="text"
              required
              value={annForm.title}
              onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Message</label>
            <textarea
              rows={4}
              required
              value={annForm.message}
              onChange={(e) => setAnnForm({ ...annForm, message: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAnnouncementOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Publish
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
