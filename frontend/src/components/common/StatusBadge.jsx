const COLOR_MAP = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Present: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Hired: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Probation: 'bg-amber-50 text-amber-700 border-amber-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'Half-Day': 'bg-amber-50 text-amber-700 border-amber-200',
  'Manager Approved': 'bg-sky-50 text-sky-700 border-sky-200',
  'Work From Home': 'bg-sky-50 text-sky-700 border-sky-200',
  Processed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Interview: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'In Progress': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Submitted: 'bg-sky-50 text-sky-700 border-sky-200',
  Acknowledged: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  Absent: 'bg-rose-50 text-rose-700 border-rose-200',
  Terminated: 'bg-rose-50 text-rose-700 border-rose-200',
  Closed: 'bg-slate-100 text-slate-600 border-slate-200',
  Cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
  Resigned: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function StatusBadge({ status }) {
  const cls = COLOR_MAP[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      {status}
    </span>
  );
}
