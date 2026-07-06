import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function SignUp() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !email || !password || !confirmPassword) {
      setError('PLEASE FILL IN ALL FIELDS!');
      return;
    }
    if (password !== confirmPassword) {
      setError('PASSWORDS DO NOT MATCH!');
      return;
    }
    if (password.length < 6) {
      setError('PASSWORD MUST BE AT LEAST 6 CHARACTERS!');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await signup(username, email, password);
      navigate('/');
    } catch (err) {
      setError(err.message?.toUpperCase() || 'SIGNUP FAILED! PLEASE TRY AGAIN.');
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
          <p className="eyebrow text-tomato">Get started</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground">
            Create your account.
          </h1>
        </div>

        {/* Tab Toggle */}
        <div className="mb-6 grid grid-cols-2 border-2 border-ink bg-background">
          <Link
            to="/signin"
            className="py-2.5 text-xs font-bold uppercase tracking-widest text-center hover:bg-surface-muted transition-colors"
          >
            Sign in
          </Link>
          <span className="py-2.5 text-xs font-bold uppercase tracking-widest text-center bg-ink text-background border-l-2 border-ink">
            Sign up
          </span>
        </div>

        {error && (
          <div className="bg-tomato text-white border-2 border-ink p-3 mb-6 font-bold uppercase tracking-wider text-xs md:text-sm shadow-[2px_2px_0px_0px_#000]">
            💥 {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="eyebrow mb-2 block">Username</span>
            <input
              type="text"
              required
              disabled={loading}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="elena_cooks"
              className="brut-input w-full"
            />
          </label>

          <label className="block">
            <span className="eyebrow mb-2 block">Email</span>
            <input
              type="email"
              required
              disabled={loading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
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

          <label className="block">
            <span className="eyebrow mb-2 block">Confirm Password</span>
            <input
              type="password"
              required
              disabled={loading}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="brut-input w-full"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full border-2 border-ink bg-tomato py-3.5 font-display text-sm font-semibold uppercase tracking-widest text-background shadow-[4px_4px_0_0_var(--ink)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_0_var(--ink)] disabled:opacity-50"
          >
            {loading ? 'CREATING ACCOUNT... ⏳' : 'Create account'}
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
      </div>
    </div>
  );
}
