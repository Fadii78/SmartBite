import React, { useEffect, useState } from 'react';
import { UserCog, Lock, Sparkles, CheckCircle2, AlertCircle, LogOut, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import useAuth from '../../hooks/useAuth';

const AdminProfilePage = () => {
  const { user, updateUserState, logout } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [aiStatus, setAiStatus] = useState(null);

  useEffect(() => {
    api
      .get('/ai/status')
      .then((res) => setAiStatus(res.data))
      .catch(() => {});
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/users/profile', { fullName, phone, address });
      updateUserState(data.user);
      toast.success('Admin profile updated!');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await api.put('/users/change-password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Admin password changed successfully!');
    } catch (err) {
      toast.error(err.message || 'Could not change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-charcoal-900">Admin Profile &amp; AI Status</h2>
          <p className="text-sm text-stone-500">
            Manage administrator credentials and inspect SmartBite AI provider status.
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-semibold"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      {/* AI Integration Status Card */}
      <div className="bg-charcoal-900 text-white rounded-2xl p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-brand-500 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-base">SmartBite AI Integration Status</h3>
            <p className="text-xs text-stone-300 mt-0.5">
              Provider: {aiStatus?.provider || 'Groq API'} • Model: {aiStatus?.model || 'Configured in backend/.env'}
            </p>
            <p className="text-xs text-stone-400 mt-1">
              API keys are stored securely on the backend and are never exposed to the browser.
            </p>
          </div>
        </div>

        <div>
          {aiStatus?.configured ? (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
              <CheckCircle2 className="w-4 h-4" />
              Connected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-400/30">
              <AlertCircle className="w-4 h-4" />
              API Key Required in .env
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-2xl border border-stone-200 p-6 shadow-card space-y-4"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
            <UserCog className="w-5 h-5 text-brand-500" />
            <h3 className="font-bold text-charcoal-900">Administrator Details</h3>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-500 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
              Phone
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
              Office / Kitchen Address
            </label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold"
          >
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving...' : 'Save Admin Profile'}
          </button>
        </form>

        <form
          onSubmit={handlePasswordChange}
          className="bg-white rounded-2xl border border-stone-200 p-6 shadow-card space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-stone-100">
            <Lock className="w-5 h-5 text-brand-500" />
            <h3 className="font-bold text-charcoal-900">Update Password</h3>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="w-full py-3 rounded-xl bg-charcoal-900 hover:bg-charcoal-800 text-white text-sm font-bold"
          >
            {savingPassword ? 'Updating...' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminProfilePage;
