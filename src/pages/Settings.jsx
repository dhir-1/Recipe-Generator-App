import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, KeyRound, Trash2, AlertTriangle } from 'lucide-react';
import { apiFetch } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

export default function Settings() {
  const { currentUser, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Account info
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // Change password state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMsg, setPwdMsg] = useState(null);
  const [pwdErr, setPwdErr] = useState(null);

  // Delete account state
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deletePwd, setDeletePwd] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteErr, setDeleteErr] = useState(null);

  useEffect(() => {
    if (!currentUser) return;
    async function load() {
      try {
        const data = await apiFetch(`/users/${currentUser.id}/profile`);
        setProfile(data);
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoadingProfile(false);
      }
    }
    load();
  }, [currentUser]);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMsg(null);
    setPwdErr(null);

    if (newPwd !== confirmPwd) {
      setPwdErr('New passwords do not match.');
      return;
    }
    if (newPwd.length < 6) {
      setPwdErr('New password must be at least 6 characters.');
      return;
    }

    setPwdLoading(true);
    try {
      await apiFetch('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          current_password: currentPwd,
          new_password: newPwd,
        }),
      });
      setPwdMsg('Password changed successfully.');
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
    } catch (err) {
      setPwdErr(err.message || 'Failed to change password.');
    } finally {
      setPwdLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteErr(null);
    if (deleteConfirm !== 'DELETE') {
      setDeleteErr('Type DELETE to confirm.');
      return;
    }
    if (!deletePwd) {
      setDeleteErr('Enter your password to confirm deletion.');
      return;
    }

    setDeleteLoading(true);
    try {
      await apiFetch('/users/me', {
        method: 'DELETE',
        body: JSON.stringify({ password: deletePwd }),
      });
      logout();
      navigate('/signin');
    } catch (err) {
      setDeleteErr(err.message || 'Failed to delete account.');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="font-heading font-black text-xl uppercase tracking-widest animate-pulse border-2 border-ink p-4 bg-surface shadow-brut">
          Loading Settings...
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-display text-3xl font-semibold tracking-tight mb-8">Settings</h1>

      {/* ── Account Info ─────────────────────────────── */}
      <section className="border-2 border-ink bg-surface p-6 shadow-brut mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="size-5 text-tomato" />
          <h2 className="font-display text-lg font-semibold uppercase tracking-widest">Account Info</h2>
        </div>
        <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
          <span className="eyebrow text-muted-foreground">Username</span>
          <span className="font-semibold">@{profile?.username || currentUser?.username}</span>

          <span className="eyebrow text-muted-foreground">Email</span>
          <span className="font-semibold">{profile?.email || '—'}</span>

          <span className="eyebrow text-muted-foreground">Member since</span>
          <span className="font-semibold">{profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : '—'}</span>
        </div>
      </section>

      {/* ── Change Password ──────────────────────────── */}
      <section className="border-2 border-ink bg-surface p-6 shadow-brut mb-8">
        <div className="flex items-center gap-2 mb-4">
          <KeyRound className="size-5 text-tomato" />
          <h2 className="font-display text-lg font-semibold uppercase tracking-widest">Change Password</h2>
        </div>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="eyebrow text-muted-foreground block mb-1">Current Password</label>
            <input
              type="password"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              required
              className="w-full border-2 border-ink bg-background p-2.5 text-sm focus:outline-none"
            />
          </div>
          <div>
            <label className="eyebrow text-muted-foreground block mb-1">New Password</label>
            <input
              type="password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              required
              minLength={6}
              className="w-full border-2 border-ink bg-background p-2.5 text-sm focus:outline-none"
            />
          </div>
          <div>
            <label className="eyebrow text-muted-foreground block mb-1">Confirm New Password</label>
            <input
              type="password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              required
              className="w-full border-2 border-ink bg-background p-2.5 text-sm focus:outline-none"
            />
          </div>
          {pwdErr && (
            <p className="text-xs font-semibold text-tomato">{pwdErr}</p>
          )}
          {pwdMsg && (
            <p className="text-xs font-semibold text-green-600">{pwdMsg}</p>
          )}
          <button
            type="submit"
            disabled={pwdLoading}
            className="border-2 border-ink bg-ink text-background px-5 py-2.5 text-xs font-semibold uppercase tracking-widest shadow-[3px_3px_0_0_var(--tomato)] cursor-pointer hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-transform disabled:opacity-50"
          >
            {pwdLoading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </section>

      {/* ── Danger Zone: Delete Account ───────────────── */}
      <section className="border-2 border-tomato bg-tomato/5 p-6 shadow-[4px_4px_0_0_var(--tomato)]">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="size-5 text-tomato" />
          <h2 className="font-display text-lg font-semibold uppercase tracking-widest text-tomato">Danger Zone</h2>
        </div>
        <p className="text-xs text-muted-foreground mb-4">
          Permanently delete your account and all associated data (recipes, likes, follows).
          This action <strong>cannot be undone</strong>.
        </p>

        <div className="space-y-3">
          <div>
            <label className="eyebrow text-muted-foreground block mb-1">Type DELETE to confirm</label>
            <input
              type="text"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="DELETE"
              className="w-full border-2 border-tomato/50 bg-background p-2.5 text-sm focus:outline-none font-mono"
            />
          </div>
          <div>
            <label className="eyebrow text-muted-foreground block mb-1">Your Password</label>
            <input
              type="password"
              value={deletePwd}
              onChange={(e) => setDeletePwd(e.target.value)}
              className="w-full border-2 border-tomato/50 bg-background p-2.5 text-sm focus:outline-none"
            />
          </div>
          {deleteErr && (
            <p className="text-xs font-semibold text-tomato">{deleteErr}</p>
          )}
          <button
            onClick={handleDeleteAccount}
            disabled={deleteLoading || deleteConfirm !== 'DELETE'}
            className="border-2 border-tomato bg-tomato text-background px-5 py-2.5 text-xs font-bold uppercase tracking-widest cursor-pointer hover:bg-tomato/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash2 className="inline size-3.5 mr-1.5 -mt-0.5" />
            {deleteLoading ? 'Deleting...' : 'Permanently Delete Account'}
          </button>
        </div>
      </section>
    </div>
  );
}
