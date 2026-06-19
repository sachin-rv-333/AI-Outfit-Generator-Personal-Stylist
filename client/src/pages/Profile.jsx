import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { 
  User, 
  Mail, 
  Calendar, 
  Lock, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useContext(AuthContext);

  // Form states
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status states
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    if (!name || !email) {
      setError('Name and Email fields are required');
      return;
    }

    if (password && password.length < 6) {
      setError('New password must be at least 6 characters');
      return;
    }

    if (password && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      setUpdating(true);
      
      const payload = { name, email };
      if (password) {
        payload.password = password;
      }

      const res = await updateProfile(payload);

      if (res.success) {
        setSuccess('Profile updated successfully!');
        setPassword('');
        setConfirmPassword('');
      } else {
        setError(res.message || 'Profile update failed.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred during profile updates.');
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">
          Stylist Profile
        </h2>
        <p className="text-zinc-400 text-sm mt-1">
          Manage your personal details and account settings.
        </p>
      </div>

      {success && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-950/30 border border-emerald-900/50 text-emerald-300 text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-red-950/30 border border-red-900/50 text-red-200 text-sm">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Info Card (4 cols) */}
        <div className="md:col-span-4 glass-panel p-6 rounded-2xl flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
          
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center font-black text-white text-3xl shadow-xl shadow-indigo-500/10 mb-4 mt-2">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>

          <h3 className="font-bold text-zinc-100 text-lg">{user?.name || 'Stylist'}</h3>
          <p className="text-xs text-zinc-500">{user?.email || 'user@example.com'}</p>

          <div className="w-full border-t border-zinc-900/80 my-5 pt-5 space-y-3.5 text-left text-xs">
            <div className="flex items-center gap-3 text-zinc-400">
              <User className="w-4 h-4 text-zinc-500" />
              <span>Full Access Stylist</span>
            </div>
            <div className="flex items-center gap-3 text-zinc-400">
              <Mail className="w-4 h-4 text-zinc-500" />
              <span className="truncate">{user?.email}</span>
            </div>
            <div className="flex items-center gap-3 text-zinc-400">
              <Calendar className="w-4 h-4 text-zinc-500" />
              <span>Joined {formatDate(user?.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Update Form (8 cols) */}
        <form onSubmit={handleSubmit} className="md:col-span-8 glass-panel p-6 rounded-2xl space-y-5">
          <h3 className="text-base font-bold text-zinc-100 border-b border-zinc-900 pb-3">Update Account Details</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">Display Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="glass-input w-full pl-10 text-xs"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-input w-full pl-10 text-xs"
                  required
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-zinc-900/60 my-2">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Change Password (optional)</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-400 text-[10px] font-semibold uppercase tracking-wider mb-2">New Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="glass-input w-full pl-10 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 text-[10px] font-semibold uppercase tracking-wider mb-2">Confirm New Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="glass-input w-full pl-10 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={updating}
            className="glass-button-primary py-3 px-6 text-xs flex items-center justify-center gap-2"
          >
            {updating ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-t-transparent border-white animate-spin"></div>
                Updating Profile...
              </>
            ) : (
              'Save Profile Changes'
            )}
          </button>

        </form>

      </div>
    </div>
  );
};

export default Profile;
