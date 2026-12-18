import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Briefcase, UserPlus, Calendar } from 'lucide-react';
import { recruitmentApi } from '../../api/recruitmentApi';
import { fetchDepartments } from '../../features/departments/departmentSlice';
import { fetchEmployees } from '../../features/employees/employeeSlice';
import { getFileUrl } from '../../api/api';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';
import { ROLES } from '../../auth/authHelper';
import toast from 'react-hot-toast';

export default function RecruitmentPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items: departments } = useSelector((state) => state.departments);
  const { items: employees } = useSelector((state) => state.employees);

  const [tab, setTab] = useState('jobs');
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [interviews, setInterviews] = useState([]);

  const [jobModal, setJobModal] = useState(false);
  const [jobForm, setJobForm] = useState({ title: '', department: '', location: '', openings: '', description: '' });

  const [candModal, setCandModal] = useState(false);
  const [candForm, setCandForm] = useState({ jobPosting: '', firstName: '', lastName: '', email: '', phone: '', experienceYears: '' });
  const [resumeFile, setResumeFile] = useState(null);

  const [intModal, setIntModal] = useState(false);
  const [intForm, setIntForm] = useState({ candidate: '', jobPosting: '', interviewer: '', scheduledAt: '', mode: 'Video' });

  const canManage = user?.role === ROLES.SUPER_ADMIN || user?.role === ROLES.HR_ADMIN;

  const loadAll = async () => {
    try {
      const [jRes, cRes, iRes] = await Promise.all([
        recruitmentApi.listJobs(),
        recruitmentApi.listCandidates(),
        recruitmentApi.listInterviews(),
      ]);
      setJobs(jRes.data.data);
      setCandidates(cRes.data.data);
      setInterviews(iRes.data.data);
    } catch {
      toast.error('Failed to load recruitment data');
    }
  };

  useEffect(() => {
    loadAll();
    dispatch(fetchDepartments({}));
    dispatch(fetchEmployees({ limit: 100 }));
  }, [dispatch]);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      await recruitmentApi.createJob({ ...jobForm, openings: Number(jobForm.openings) || 1 });
      toast.success('Job vacancy created');
      setJobModal(false);
      setJobForm({ title: '', department: '', location: '', openings: '', description: '' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create job');
    }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(candForm).forEach(([k, v]) => fd.append(k, v));
    if (resumeFile) fd.append('resume', resumeFile);
    try {
      await recruitmentApi.createCandidate(fd);
      toast.success('Candidate added');
      setCandModal(false);
      setResumeFile(null);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add candidate');
    }
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    try {
      await recruitmentApi.scheduleInterview(intForm);
      toast.success('Interview scheduled');
      setIntModal(false);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule interview');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Recruitment</h1>
        </div>
        {canManage && (
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setJobModal(true)} className="btn-primary">
              <Plus className="h-4 w-4" /> Post Job
            </button>
            <button onClick={() => setCandModal(true)} className="btn-secondary">
              <UserPlus className="h-4 w-4" /> Add Candidate
            </button>
            <button onClick={() => setIntModal(true)} className="btn-secondary">
              <Calendar className="h-4 w-4" /> Schedule Interview
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        {['jobs', 'candidates', 'interviews'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 ${tab === t ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500'
              }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'jobs' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {jobs.length === 0 ? (
            <div className="col-span-full card">
              <EmptyState title="No job postings" />
            </div>
          ) : (
            jobs.map((j) => (
              <div key={j._id} className="card p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <Briefcase className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{j.title}</h3>
                      <p className="text-xs text-slate-500">
                        {j.department?.name} • {j.location}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={j.status} />
                </div>
                <p className="text-xs text-slate-600 line-clamp-2">{j.description}</p>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>{j.openings} opening(s)</span>
                  <span>{j.employmentType}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'candidates' && (
        <div className="card overflow-hidden">
          {candidates.length === 0 ? (
            <EmptyState title="No candidates yet" />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Candidate</th>
                  <th className="px-4 py-3">Job</th>
                  <th className="px-4 py-3">Experience</th>
                  <th className="px-4 py-3">Resume</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {candidates.map((c) => (
                  <tr key={c._id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">
                        {c.firstName} {c.lastName}
                      </p>
                      <p className="text-xs text-slate-500">{c.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{c.jobPosting?.title}</td>
                    <td className="px-4 py-3 text-slate-600">{c.experienceYears} yrs</td>
                    <td className="px-4 py-3">
                      {c.resumeUrl ? (
                        <a
                          href={getFileUrl(c.resumeUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-medium text-indigo-600 hover:underline"
                        >
                          View Resume
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={c.status}
                        onChange={async (e) => {
                          await recruitmentApi.updateCandidateStatus(c._id, { status: e.target.value });
                          toast.success('Status updated');
                          loadAll();
                        }}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                      >
                        {['Applied', 'Screening', 'Interview', 'Offered', 'Hired', 'Rejected'].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'interviews' && (
        <div className="card overflow-hidden">
          {interviews.length === 0 ? (
            <EmptyState title="No interviews scheduled" />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Candidate</th>
                  <th className="px-4 py-3">Job</th>
                  <th className="px-4 py-3">Interviewer</th>
                  <th className="px-4 py-3">Scheduled At</th>
                  <th className="px-4 py-3">Mode</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {interviews.map((i) => (
                  <tr key={i._id}>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {i.candidate?.firstName} {i.candidate?.lastName}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{i.jobPosting?.title}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {i.interviewer?.firstName} {i.interviewer?.lastName}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(i.scheduledAt)}</td>
                    <td className="px-4 py-3 text-slate-600">{i.mode}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={i.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Modals */}
      <Modal isOpen={jobModal} onClose={() => setJobModal(false)} title="Create Job Vacancy">
        <form onSubmit={handleCreateJob} className="space-y-4">
          <input
            type="text"
            required
            placeholder="Job Title"
            value={jobForm.title}
            onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
            className="input-field"
          />
          <select
            required
            value={jobForm.department}
            onChange={(e) => setJobForm({ ...jobForm, department: e.target.value })}
            className="input-field"
          >
            <option value="">Select Department</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Location"
              value={jobForm.location}
              onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
              className="input-field"
            />
            <input
              type="number"
              min={1}
              placeholder="Openings"
              value={jobForm.openings}
              onChange={(e) => setJobForm({ ...jobForm, openings: Number(e.target.value) })}
              className="input-field"
            />
          </div>
          <textarea
            rows={4}
            required
            placeholder="Job Description"
            value={jobForm.description}
            onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
            className="input-field"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setJobModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Publish Job
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={candModal} onClose={() => setCandModal(false)} title="Add Candidate">
        <form onSubmit={handleAddCandidate} className="space-y-4">
          <select
            required
            value={candForm.jobPosting}
            onChange={(e) => setCandForm({ ...candForm, jobPosting: e.target.value })}
            className="input-field"
          >
            <option value="">Select Job Opening</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="First Name"
              value={candForm.firstName}
              onChange={(e) => setCandForm({ ...candForm, firstName: e.target.value })}
              className="input-field"
            />
            <input
              type="text"
              required
              placeholder="Last Name"
              value={candForm.lastName}
              onChange={(e) => setCandForm({ ...candForm, lastName: e.target.value })}
              className="input-field"
            />
          </div>
          <input
            type="email"
            required
            placeholder="Email"
            value={candForm.email}
            onChange={(e) => setCandForm({ ...candForm, email: e.target.value })}
            className="input-field"
          />
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={(e) => setResumeFile(e.target.files[0])}
            className="block w-full text-xs text-slate-500"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCandModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Candidate
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={intModal} onClose={() => setIntModal(false)} title="Schedule Interview">
        <form onSubmit={handleScheduleInterview} className="space-y-4">
          <select
            required
            value={intForm.candidate}
            onChange={(e) => {
              const cand = candidates.find((c) => c._id === e.target.value);
              setIntForm({
                ...intForm,
                candidate: e.target.value,
                jobPosting: cand?.jobPosting?._id || '',
              });
            }}
            className="input-field"
          >
            <option value="">Select Candidate</option>
            {candidates.map((c) => (
              <option key={c._id} value={c._id}>
                {c.firstName} {c.lastName} ({c.jobPosting?.title})
              </option>
            ))}
          </select>
          <select
            required
            value={intForm.interviewer}
            onChange={(e) => setIntForm({ ...intForm, interviewer: e.target.value })}
            className="input-field"
          >
            <option value="">Select Interviewer</option>
            {employees.map((emp) => (
              <option key={emp._id} value={emp._id}>
                {emp.firstName} {emp.lastName}
              </option>
            ))}
          </select>
          <input
            type="datetime-local"
            required
            value={intForm.scheduledAt}
            onChange={(e) => setIntForm({ ...intForm, scheduledAt: e.target.value })}
            className="input-field"
          />
          <select
            value={intForm.mode}
            onChange={(e) => setIntForm({ ...intForm, mode: e.target.value })}
            className="input-field"
          >
            <option value="Video">Video</option>
            <option value="In-Person">In-Person</option>
            <option value="Phone">Phone</option>
          </select>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIntModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Schedule
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
