import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Download, Play, DollarSign, CheckCircle2, Plus } from 'lucide-react';
import { fetchPayrolls, fetchSalaryStructures } from '../../features/payroll/payrollSlice';
import { fetchEmployees } from '../../features/employees/employeeSlice';
import { payrollApi } from '../../api/payrollApi';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import SkeletonLoader from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import { formatCurrency } from '../../utils/formatters';
import { ROLES } from '../../auth/authHelper';
import toast from 'react-hot-toast';

export default function PayrollPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items: payrolls, structures, meta, loading } = useSelector((state) => state.payroll);
  const { items: employees } = useSelector((state) => state.employees);

  const now = new Date();
  const [tab, setTab] = useState('history');
  const [page, setPage] = useState(1);
  const [genOpen, setGenOpen] = useState(false);
  const [genForm, setGenForm] = useState({ month: now.getMonth() + 1, year: now.getFullYear() });

  const [structOpen, setStructOpen] = useState(false);
  const [structForm, setStructForm] = useState({
    employee: '',
    basicSalary: '',
    housing: '',
    transport: '',
    medical: '',
    tax: '',
    providentFund: '',
  });

  const canManage = user?.role === ROLES.SUPER_ADMIN || user?.role === ROLES.HR_ADMIN;

  useEffect(() => {
    dispatch(fetchPayrolls({ page, limit: 10 }));
    dispatch(fetchSalaryStructures());
    if (canManage) dispatch(fetchEmployees({ limit: 100 }));
  }, [dispatch, page, canManage]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    try {
      const res = await payrollApi.generate(genForm);
      toast.success(res.data.message);
      setGenOpen(false);
      dispatch(fetchPayrolls({ page, limit: 10 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payroll generation failed');
    }
  };

  const handleSaveStructure = async (e) => {
    e.preventDefault();
    try {
      await payrollApi.upsertStructure({
        employee: structForm.employee,
        basicSalary: Number(structForm.basicSalary),
        allowances: {
          housing: Number(structForm.housing),
          transport: Number(structForm.transport),
          medical: Number(structForm.medical),
        },
        deductions: {
          tax: Number(structForm.tax),
          providentFund: Number(structForm.providentFund),
        },
      });
      toast.success('Salary structure saved');
      setStructOpen(false);
      setStructForm({
        employee: '',
        basicSalary: '',
        housing: '',
        transport: '',
        medical: '',
        tax: '',
        providentFund: '',
      });
      dispatch(fetchSalaryStructures());
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save structure');
    }
  };

  const handleDownloadPayslip = async (p) => {
    try {
      const res = await payrollApi.downloadPayslip(p._id);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Payslip-${p.employee?.employeeId || 'EMP'}-${p.month}-${p.year}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      toast.error('Failed to download payslip');
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await payrollApi.markPaid(id);
      toast.success('Marked as Paid');
      dispatch(fetchPayrolls({ page, limit: 10 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Payroll & Payslips</h1>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <button onClick={() => setStructOpen(true)} className="btn-secondary">
              <Plus className="h-4 w-4" /> Set Salary Structure
            </button>
            <button onClick={() => setGenOpen(true)} className="btn-primary">
              <Play className="h-4 w-4" /> Generate Payroll
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        {[
          { id: 'history', label: 'Payroll History' },
          ...(canManage ? [{ id: 'structures', label: 'Salary Structures' }] : []),
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition ${tab === t.id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500'
              }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'history' ? (
        <div className="card overflow-hidden">
          {loading ? (
            <SkeletonLoader rows={5} />
          ) : payrolls.length === 0 ? (
            <EmptyState title="No payroll records" description="Generate monthly payroll to see payslips here." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Period</th>
                    <th className="px-4 py-3">Gross</th>
                    <th className="px-4 py-3">Deductions</th>
                    <th className="px-4 py-3">Net Salary</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payrolls.map((p) => (
                    <tr key={p._id}>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {p.employee?.firstName} {p.employee?.lastName}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {p.month}/{p.year}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{formatCurrency(p.grossSalary)}</td>
                      <td className="px-4 py-3 text-rose-600">-{formatCurrency(p.totalDeductions)}</td>
                      <td className="px-4 py-3 font-semibold text-emerald-700">{formatCurrency(p.netSalary)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        {canManage && p.status !== 'Paid' && (
                          <button
                            onClick={() => handleMarkPaid(p._id)}
                            title="Mark as Paid"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Pay
                          </button>
                        )}
                        <button
                          onClick={() => handleDownloadPayslip(p)}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                        >
                          <Download className="h-3.5 w-3.5" /> PDF
                        </button>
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
          {structures.length === 0 ? (
            <EmptyState title="No salary structures configured" />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Basic</th>
                  <th className="px-4 py-3">Allowances</th>
                  <th className="px-4 py-3">Deductions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {structures.map((s) => {
                  const allow =
                    (s.allowances?.housing || 0) +
                    (s.allowances?.transport || 0) +
                    (s.allowances?.medical || 0) +
                    (s.allowances?.other || 0);
                  const ded =
                    (s.deductions?.tax || 0) +
                    (s.deductions?.providentFund || 0) +
                    (s.deductions?.insurance || 0) +
                    (s.deductions?.other || 0);
                  return (
                    <tr key={s._id}>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {s.employee?.firstName} {s.employee?.lastName}
                      </td>
                      <td className="px-4 py-3">{formatCurrency(s.basicSalary)}</td>
                      <td className="px-4 py-3 text-emerald-700">+{formatCurrency(allow)}</td>
                      <td className="px-4 py-3 text-rose-600">-{formatCurrency(ded)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      <Modal isOpen={genOpen} onClose={() => setGenOpen(false)} title="Generate Monthly Payroll">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Month</label>
              <input
                type="number"
                min={1}
                max={12}
                required
                value={genForm.month}
                onChange={(e) => setGenForm({ ...genForm, month: Number(e.target.value) })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Year</label>
              <input
                type="number"
                required
                value={genForm.year}
                onChange={(e) => setGenForm({ ...genForm, year: Number(e.target.value) })}
                className="input-field"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setGenOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <DollarSign className="h-4 w-4" /> Run Payroll
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={structOpen} onClose={() => setStructOpen(false)} title="Set Employee Salary Structure">
        <form onSubmit={handleSaveStructure} className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">Employee</label>
            <select
              required
              value={structForm.employee}
              onChange={(e) => setStructForm({ ...structForm, employee: e.target.value })}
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
            <label className="mb-1 block text-xs font-semibold text-slate-600">Basic Salary</label>
            <input
              type="number"
              required
              value={structForm.basicSalary}
              onChange={(e) => setStructForm({ ...structForm, basicSalary: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Housing Allowance</label>
            <input
              type="number"
              value={structForm.housing}
              onChange={(e) => setStructForm({ ...structForm, housing: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Transport Allowance</label>
            <input
              type="number"
              value={structForm.transport}
              onChange={(e) => setStructForm({ ...structForm, transport: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Medical Allowance</label>
            <input
              type="number"
              value={structForm.medical}
              onChange={(e) => setStructForm({ ...structForm, medical: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Tax Deduction</label>
            <input
              type="number"
              value={structForm.tax}
              onChange={(e) => setStructForm({ ...structForm, tax: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Provident Fund</label>
            <input
              type="number"
              value={structForm.providentFund}
              onChange={(e) => setStructForm({ ...structForm, providentFund: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setStructOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Structure
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
