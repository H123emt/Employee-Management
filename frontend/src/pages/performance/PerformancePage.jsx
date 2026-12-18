import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Star } from 'lucide-react';
import { performanceApi } from '../../api/performanceApi';
import { fetchEmployees } from '../../features/employees/employeeSlice';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { ROLES } from '../../auth/authHelper';
import toast from 'react-hot-toast';

export default function PerformancePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items: employees } = useSelector((state) => state.employees);

  const [reviews, setReviews] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    employee: '',
    reviewPeriod: '',
    goalTitle: '',
    rating: '',
    managerFeedback: '',
    status: 'Submitted',
  });

  const canEvaluate =
    user?.role === ROLES.SUPER_ADMIN ||
    user?.role === ROLES.HR_ADMIN ||
    user?.role === ROLES.DEPARTMENT_MANAGER;

  const loadReviews = async () => {
    try {
      const res = await performanceApi.list();
      setReviews(res.data.data);
    } catch {
      toast.error('Failed to load performance reviews');
    }
  };

  useEffect(() => {
    loadReviews();
    if (canEvaluate) dispatch(fetchEmployees({ limit: 100 }));
  }, [dispatch, canEvaluate]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await performanceApi.create({
        employee: form.employee,
        reviewPeriod: form.reviewPeriod,
        goals: form.goalTitle ? [{ title: form.goalTitle, status: 'In Progress', progress: 50 }] : [],
        rating: Number(form.rating),
        managerFeedback: form.managerFeedback,
        status: form.status,
      });
      toast.success('Performance review created');
      setModalOpen(false);
      loadReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create review');
    }
  };

  const handleAcknowledge = async (id) => {
    try {
      await performanceApi.update(id, { status: 'Acknowledged' });
      toast.success('Review acknowledged');
      loadReviews();
    } catch {
      toast.error('Action failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Performance Management</h1>
        </div>
        {canEvaluate && (
          <button onClick={() => setModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> New Review
          </button>
        )}
      </div>

      {reviews.length === 0 ? (
        <div className="card">
          <EmptyState title="No performance reviews yet" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <div key={rev._id} className="card p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900">
                    {rev.employee?.firstName} {rev.employee?.lastName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {rev.reviewPeriod} • Reviewer: {rev.reviewer?.firstName} {rev.reviewer?.lastName}
                  </p>
                </div>
                <StatusBadge status={rev.status} />
              </div>

              {rev.rating && (
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star key={idx} className={`h-4 w-4 ${idx < rev.rating ? 'fill-amber-400' : 'text-slate-200'}`} />
                  ))}
                  <span className="ml-2 text-xs font-semibold text-slate-700">{rev.rating} / 5</span>
                </div>
              )}

              {rev.goals?.length > 0 && (
                <div className="rounded-lg bg-slate-50 p-3 space-y-1">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Goals</p>
                  {rev.goals.map((g) => (
                    <p key={g._id} className="text-xs text-slate-700">
                      • {g.title} ({g.status})
                    </p>
                  ))}
                </div>
              )}

              {rev.managerFeedback && (
                <p className="text-sm text-slate-600">
                  <span className="font-semibold text-slate-800">Feedback: </span>
                  {rev.managerFeedback}
                </p>
              )}

              {user?.role === ROLES.EMPLOYEE && rev.status === 'Submitted' && (
                <button onClick={() => handleAcknowledge(rev._id)} className="btn-secondary text-xs py-1.5">
                  Acknowledge Review
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Performance Review">
        <form onSubmit={handleCreate} className="space-y-4">
          <select
            required
            value={form.employee}
            onChange={(e) => setForm({ ...form, employee: e.target.value })}
            className="input-field"
          >
            <option value="">Select Employee</option>
            {employees.map((e) => (
              <option key={e._id} value={e._id}>
                {e.firstName} {e.lastName} ({e.employeeId})
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Period"
              value={form.reviewPeriod}
              onChange={(e) => setForm({ ...form, reviewPeriod: e.target.value })}
              className="input-field"
            />
            <input
              type="number"
              min={1}
              max={5}
              required
              placeholder="Rating (1-5)"
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: e.target.value })}
              className="input-field"
            />
          </div>
          <input
            type="text"
            placeholder="Primary Goal"
            value={form.goalTitle}
            onChange={(e) => setForm({ ...form, goalTitle: e.target.value })}
            className="input-field"
          />
          <textarea
            rows={3}
            required
            placeholder="Manager Feedback"
            value={form.managerFeedback}
            onChange={(e) => setForm({ ...form, managerFeedback: e.target.value })}
            className="input-field"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Submit Review
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
