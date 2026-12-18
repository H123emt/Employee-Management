import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Camera, Mail, Phone, Building2, Briefcase, Calendar } from 'lucide-react';
import { employeeApi } from '../../api/employeeApi';
import { authApi } from '../../api/authApi';
import { getFileUrl } from '../../api/api';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate, getInitials } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });

  const loadProfile = async () => {
    try {
      const res = await employeeApi.getMe();
      const emp = res.data.data;
      setProfile(emp);
      setPhone(emp.phone || '');
      setCity(emp.address?.city || '');
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !profile) return;
    const fd = new FormData();
    fd.append('photo', file);
    try {
      await employeeApi.uploadPhoto(profile._id, fd);
      toast.success('Profile photo updated');
      loadProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Photo upload failed');
    }
  };

  const handleSaveContact = async (e) => {
    e.preventDefault();
    if (!profile) return;
    try {
      await employeeApi.update(profile._id, {
        phone,
        address: { ...profile.address, city },
      });
      toast.success('Profile updated');
      loadProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await authApi.changePassword(passwords);
      toast.success('Password updated');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    }
  };

  if (loading) return <div className="card h-64 animate-pulse bg-slate-100" />;

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>

      <div className="card p-6">
        <div className="flex flex-wrap items-center gap-6">
          <div className="relative">
            {profile?.photoUrl ? (
              <img
                src={getFileUrl(profile.photoUrl)}
                alt={user?.name}
                className="h-20 w-20 rounded-full object-cover border-2 border-indigo-100"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-600 text-2xl font-bold text-white">
                {getInitials(user?.name)}
              </div>
            )}
            {profile && (
              <label className="absolute bottom-0 right-0 cursor-pointer rounded-full bg-white p-1.5 shadow-md border border-slate-200 hover:bg-slate-50">
                <Camera className="h-4 w-4 text-slate-700" />
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
              </label>
            )}
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900">
              {profile ? `${profile.firstName} ${profile.lastName}` : user?.name}
            </h2>
            <p className="text-sm text-slate-500">
              {user?.role} {profile ? `• ${profile.employeeId}` : ''}
            </p>
            {profile && <StatusBadge status={profile.employmentStatus} />}
          </div>
        </div>

        {profile && (
          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Mail className="h-4 w-4 text-slate-400" /> {profile.email}
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Building2 className="h-4 w-4 text-slate-400" /> {profile.department?.name || 'Unassigned'}
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Briefcase className="h-4 w-4 text-slate-400" /> {profile.designation?.title || 'Unassigned'}
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Calendar className="h-4 w-4 text-slate-400" /> Joined {formatDate(profile.joiningDate)}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {profile && (
          <form onSubmit={handleSaveContact} className="card p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Contact Information</h3>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Phone</label>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">City</label>
              <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="input-field" />
            </div>
            <button type="submit" className="btn-primary">
              Save Contact Info
            </button>
          </form>
        )}

        <form onSubmit={handleChangePassword} className="card p-6 space-y-4">
          <h3 className="text-base font-semibold text-slate-900">Security & Password</h3>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Current Password</label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <button type="submit" className="btn-secondary">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
