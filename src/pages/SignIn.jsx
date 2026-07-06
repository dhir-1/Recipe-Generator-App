import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function SignIn() {
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Password Reset States
  const [view, setView] = useState('signin'); // 'signin', 'forgot', 'reset'
  const [resetEmail, setResetEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!resetEmail) {
      setError('PLEASE ENTER YOUR EMAIL!');
      return;
    }
    setLoading(true);
    setError('');
    setSuccessMessage('');
    try {
      const res = await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: resetEmail }),
      });
      if (res && res.token) {
        setResetToken(res.token);
        setSuccessMessage(`RESET TOKEN GENERATED! COPIED BELOW.`);
        setView('reset');
      } else {
        setSuccessMessage('Token generated.');
        setView('reset');
      }
    } catch (err) {
      setError(err.message?.toUpperCase() || 'EMAIL NOT REGISTERED.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetToken || !newPassword) {
      setError('PLEASE FILL IN ALL FIELDS!');
      return;
    }
    setLoading(true);
    setError('');
    setSuccessMessage('');
    try {
      await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken, new_password: newPassword }),
      });
      setSuccessMessage('PASSWORD RESET SUCCESSFUL! SIGN IN NOW.');
      setView('signin');
      setPassword('');
    } catch (err) {
      setError(err.message?.toUpperCase() || 'INVALID OR EXPIRED RESET TOKEN.');
    } finally {
      setLoading(false);
    }
  };

  // If redirect path is stored in location state, go there, otherwise go to home
  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!usernameOrEmail || !password) {
      setError('PLEASE FILL IN ALL FIELDS!');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await login(usernameOrEmail, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message?.toUpperCase() || 'LOGIN FAILED! CHECK YOUR CREDENTIALS.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-6 py-20">
      <div className="mb-8 text-center">
        <Link to="/" className="inline-flex items-center gap-2">
          <span className="grid size-8 place-items-center border-2 border-ink bg-tomato text-xs font-bold text-background">
            AM
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">Ambrosia</span>
        </Link>
      </div>

      <div className="brut-card p-8 shadow-[6px_6px_0_0_var(--ink)] bg-surface">
        <div className="mb-8 text-center">
          <p className="eyebrow text-tomato">Welcome back</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground">
            Sign in to your kitchen.
          </h1>
        </div>

        {/* Tab Toggle */}
        <div className="mb-6 grid grid-cols-2 border-2 border-ink bg-background">
          <span className="py-2.5 text-xs font-bold uppercase tracking-widest text-center bg-ink text-background">
            Sign in
          </span>
          <Link
            to="/signup"
            className="py-2.5 text-xs font-bold uppercase tracking-widest text-center hover:bg-surface-muted transition-colors border-l-2 border-ink"
          >
            Sign up
          </Link>
        </div>

        {error && (
          <div className="bg-tomato text-white border-2 border-ink p-3 mb-6 font-bold uppercase tracking-wider text-xs md:text-sm shadow-[2px_2px_0px_0px_#000]">
            💥 {error}
          </div>
        )}

        {successMessage && (
          <div className="bg-brutal-green text-black border-2 border-ink p-3 mb-6 font-bold uppercase tracking-wider text-xs md:text-sm shadow-[2px_2px_0px_0px_#000]">
            🎉 {successMessage}
          </div>
        )}

        {view === 'signin' && (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="eyebrow mb-2 block">Username or Email</span>
              <input
                type="text"
                required
                disabled={loading}
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
                placeholder="chef_ramsay"
                className="brut-input w-full"
              />
            </label>

            <label className="block">
              <span className="eyebrow mb-2 block">Password</span>
              <input
                type="password"
                required
                disabled={loading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="brut-input w-full"
              />
            </label>

            <div className="text-right">
              <button
                type="button"
                onClick={() => { setView('forgot'); setError(''); setSuccessMessage(''); }}
                className="text-xs font-bold uppercase tracking-wider text-tomato hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full border-2 border-ink bg-tomato py-3.5 font-display text-sm font-semibold uppercase tracking-widest text-background shadow-[4px_4px_0_0_var(--ink)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_0_var(--ink)] disabled:opacity-50"
            >
              {loading ? 'LOGGING IN... ⏳' : 'Sign in'}
            </button>

            <div className="relative py-3">
              <div className="absolute inset-0 flex items-center">
                <div className="h-px w-full bg-ink/10" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-surface px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  or
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled
              className="w-full border-2 border-ink bg-surface-muted py-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground opacity-50 cursor-not-allowed"
            >
              Continue with Google (Unavailable)
            </button>
          </form>
        )}

        {view === 'forgot' && (
          <form className="space-y-4" onSubmit={handleForgotPassword}>
            <p className="text-xs text-muted-foreground uppercase font-semibold leading-relaxed mb-2">
              Enter your registered email address to request a temporary reset token.
            </p>
            <label className="block">
              <span className="eyebrow mb-2 block">Email Address</span>
              <input
                type="email"
                required
                disabled={loading}
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="chef@smartmeal.com"
                className="brut-input w-full"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full border-2 border-ink bg-tomato py-3.5 font-display text-xs font-semibold uppercase tracking-widest text-background shadow-[4px_4px_0_0_var(--ink)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_0_var(--ink)]"
            >
              {loading ? 'REQUESTING RESETS... ⏳' : 'Request Token 🔑'}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => { setView('signin'); setError(''); setSuccessMessage(''); }}
                className="text-xs font-bold uppercase tracking-wider text-foreground hover:underline cursor-pointer"
              >
                ← Back to Sign In
              </button>
            </div>
          </form>
        )}

        {view === 'reset' && (
          <form className="space-y-4" onSubmit={handleResetPassword}>
            <p className="text-xs text-muted-foreground uppercase font-semibold leading-relaxed mb-2">
              Please enter the generated token and your desired new password.
            </p>
            <label className="block">
              <span className="eyebrow mb-2 block">Reset Token</span>
              <input
                type="text"
                required
                disabled={loading}
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Paste token here"
                className="brut-input w-full"
              />
            </label>

            <label className="block">
              <span className="eyebrow mb-2 block">New Password</span>
              <input
                type="password"
                required
                disabled={loading}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="brut-input w-full"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full border-2 border-ink bg-tomato py-3.5 font-display text-xs font-semibold uppercase tracking-widest text-background shadow-[4px_4px_0_0_var(--ink)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_0_var(--ink)]"
            >
              {loading ? 'RESETTING PASSWORD... ⏳' : 'Reset Password 🔑'}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => { setView('signin'); setError(''); setSuccessMessage(''); }}
                className="text-xs font-bold uppercase tracking-wider text-foreground hover:underline cursor-pointer"
              >
                ← Cancel and Sign In
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
