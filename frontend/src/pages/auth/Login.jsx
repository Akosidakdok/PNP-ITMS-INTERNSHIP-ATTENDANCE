import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Lock, User } from 'lucide-react';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [retryAfter, setRetryAfter] = useState(0);
  const { login } = useAuth();
  const navigate = useNavigate();

  const [error, setError] = useState('');

  useEffect(() => {
    if (retryAfter <= 0) return;
    const timer = window.setTimeout(
      () => setRetryAfter(seconds => Math.max(0, seconds - 1)),
      1000
    );
    return () => window.clearTimeout(timer);
  }, [retryAfter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (retryAfter > 0) return;
    if (!form.username || !form.password) {
      setError('Please fill in all fields');
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const username = form.username.trim().toLowerCase();
      const password = String(form.password).trim();
      const user = await login(username, password);
      toast.success(`Welcome back, ${user.full_name || user.username}!`);
      const needsInitialFaceEnrollment = user.role === 'intern'
        && user.self_face_enrollment_available
        && !user.face_registered;
      navigate(
        needsInitialFaceEnrollment
          ? '/intern/profile'
          : user.role === 'admin' ? '/admin' : '/intern',
        { replace: true }
      );
    } catch (err) {
      const message = err?.response?.data?.error || 'Login failed. Please check your credentials.';
      const serverRetryAfter = Number(err?.response?.data?.retry_after_seconds || 0);
      if (serverRetryAfter > 0) {
        setRetryAfter(Math.ceil(serverRetryAfter));
      }
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen min-h-[100dvh] flex flex-col justify-between items-center px-5 py-5 sm:py-6 gap-4">
      <div className="login-screen__frame" aria-hidden="true" />

      {/* Top Classification Header */}
      <div className="login-screen__classification relative z-10" aria-hidden="true">
        <span className="login-screen__classification-rule" />
        <span>Official system access</span>
        <span className="login-screen__classification-rule" />
      </div>

      {/* Centered Identity + Airy Sign In Stack */}
      <main className="my-auto py-1 w-full max-w-md relative z-10 flex flex-col items-center">
        <div className="text-center animate-fade-in">
          <div className="login-screen__logo-wrap">
            <div className="login-screen__logo-halo" aria-hidden="true" />
            <div className="login-screen__logo-badge">
              <img
                src="/ITMS_LOGO.png"
                alt="PNP-ITMS Seal"
                draggable="false"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
          </div>

          <p className="login-screen__agency">Philippine National Police</p>
          <h1 className="login-screen__title">PNP-IDTMS</h1>
          <p className="login-screen__subtitle">
            Information Technology and Data Management System
          </p>
        </div>

        <div className="login-screen__card px-6 py-6 sm:px-7 sm:py-6 mt-7 sm:mt-8 animate-scale-in">
          <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-200/85 text-center mb-5">
            Sign In
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-group">
              <label className="text-xs font-medium text-blue-200/85 mb-1.5 block" htmlFor="username">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" style={{ zIndex: 1 }} />
                <input
                  id="username"
                  type="text"
                  className="form-input login-screen__input"
                  style={{ paddingLeft: '2.25rem' }}
                  placeholder="Enter your username"
                  value={form.username}
                  onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                  autoComplete="username"
                  autoFocus
                />
              </div>
            </div>

            <div className="form-group">
              <label className="text-xs font-medium text-blue-200/85 mb-1.5 block" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" style={{ zIndex: 1 }} />
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  className="form-input login-screen__input"
                  style={{ paddingLeft: '2.25rem', paddingRight: '2.5rem' }}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  onClick={() => setShowPass(v => !v)}
                  tabIndex={-1}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-1.5">
              <button
                id="login-submit"
                type="submit"
                className="btn btn-primary w-full h-10 text-sm font-semibold"
                disabled={loading || retryAfter > 0}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    Signing in...
                  </span>
                ) : retryAfter > 0
                  ? `Try again in ${retryAfter}s`
                  : 'Sign In'}
              </button>
            </div>
            {error && (
              <p className="text-xs text-red-200 bg-red-500/15 border border-red-400/30 rounded-lg px-3 py-2" role="alert">
                {error}
              </p>
            )}
          </form>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-blue-200/70">
          <a href="/legal?document=terms" target="_blank" rel="noreferrer" className="hover:text-white hover:underline">
            Terms and Conditions
          </a>
          <span aria-hidden="true">&middot;</span>
          <a href="/legal?document=privacy" target="_blank" rel="noreferrer" className="hover:text-white hover:underline">
            Privacy Notice
          </a>
        </div>
      </main>

      {/* Bottom Classification & Credit */}
      <footer className="relative z-10 text-center space-y-1.5">
        <p className="login-screen__footer">Secure internal information system</p>
        <p className="text-[11px] text-blue-300/45 select-none">
          PNP-ITMS &copy; {new Date().getFullYear()} &middot; Created by Students of Pamantasan ng Lungsod Ng Valenzuela
        </p>
      </footer>
    </div>
  );
}
