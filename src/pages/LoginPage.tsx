import { useEffect, useState, type FormEvent } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Package,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { BOOTSTRAP_ADMIN_EMAIL } from '../data/seedData';
import {
  auth,
  logOut,
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '../lib/firebase';
import { fetchMyStoreOrders, formatTimestamp } from '../services/firestoreService';
import type { StoreOrder } from '../types/models';
import { validateAuthCredentials } from '../utils/validation';

type AuthMode = 'login' | 'signup' | 'reset';

interface LoginPageProps {
  onNavigate: (path: string) => void;
}

function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your details and try again.';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in was cancelled. Please try again.';
    case 'auth/operation-not-allowed':
      return 'Email/password sign-in is not enabled yet for this project. Please use Google sign-in.';
    default:
      return 'Unable to complete sign-in right now. Please try again or use Google sign-in.';
  }
}

export function LoginPage({ onNavigate }: LoginPageProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [mode, setMode] = useState<AuthMode>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }
    let cancelled = false;
    setLoadingOrders(true);
    void fetchMyStoreOrders(user.uid).then((rows) => {
      if (!cancelled) {
        setOrders(rows);
        setLoadingOrders(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setFormError('');
    setStatusMessage('');
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError('');
    setStatusMessage('');

    const validation = validateAuthCredentials({ mode, email, password, displayName });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
      } else if (mode === 'signup') {
        await signUpWithEmail(email, password, displayName);
        setStatusMessage('Account created. You are now signed in.');
      } else {
        await resetPassword(email);
        setStatusMessage('Password reset email sent. Check your inbox and spam folder.');
      }
    } catch (err) {
      setFormError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setFormError('');
    setStatusMessage('');
    setGoogleBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setFormError(mapFirebaseAuthError(err));
    } finally {
      setGoogleBusy(false);
    }
  }

  if (!authReady) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#7047EB]" />
      </div>
    );
  }

  // Signed-in account portal
  if (user) {
    const isAdminAccount =
      user.emailVerified && user.email === BOOTSTRAP_ADMIN_EMAIL;
    const initials = (user.displayName || user.email || 'U')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('');

    return (
      <section className="max-w-5xl mx-auto px-6 py-12 lg:py-16">
        <Breadcrumbs items={[{ label: 'Account' }]} onNavigate={onNavigate} />

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#101B3D] text-white font-display font-bold text-lg flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#101B3D]">
                {user.displayName || 'Welcome back'}
              </h1>
              <p className="text-sm text-slate-600">{user.email}</p>
              <p className="text-xs text-slate-500 mt-1 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#12C8D5]" aria-hidden="true" />
                {user.emailVerified ? 'Verified account' : 'Email verification pending'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isAdminAccount && (
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] transition-colors cursor-pointer"
              >
                Open Admin Dashboard
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/store')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#101B3D] bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              Visit Store
            </button>
            <button
              type="button"
              onClick={() => void logOut()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:text-[#101B3D] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#101B3D]">
                Your Store Orders
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Track digital kit and starter pack order requests placed with this account.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/store')}
              className="text-xs font-semibold text-[#7047EB] hover:text-[#101B3D] cursor-pointer"
            >
              Browse Store →
            </button>
          </div>

          {loadingOrders ? (
            <div className="py-8 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#7047EB]" />
              Loading order history...
            </div>
          ) : orders.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl">
              <Package className="w-8 h-8 text-slate-300 mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm font-medium text-[#101B3D]">No orders placed yet</p>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Explore SEO audit kits, landing page templates, and launch starter packs.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/store')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#101B3D] rounded-lg hover:bg-[#172554] cursor-pointer"
              >
                Explore Digital Store
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-mono text-sm font-semibold text-[#101B3D]">
                      {ord.orderNumber}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {ord.items.map((it) => `${it.name} ×${it.quantity}`).join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="font-mono text-sm font-semibold text-[#101B3D] tabular-nums">
                      ${ord.totalUsd.toFixed(2)}
                    </span>
                    <span className="text-xs font-medium capitalize text-[#7047EB] bg-[#7047EB]/10 px-2.5 py-1 rounded-md">
                      {ord.status}
                    </span>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {formatTimestamp(ord.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-6 py-12 lg:py-16">
      <Breadcrumbs items={[{ label: 'Login' }]} onNavigate={onNavigate} />

      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-slate-200 bg-white">
        {/* Left brand panel */}
        <div className="order-2 lg:order-1 lg:col-span-5 bg-[#101B3D] text-white p-8 lg:p-10 flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wide text-[#12C8D5] mb-3">
              Ayush Media Works
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight leading-tight mb-4">
              {mode === 'signup'
                ? 'Create your client account.'
                : mode === 'reset'
                ? 'Reset your password.'
                : 'Welcome back.'}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed mb-8">
              Access your Digital Store order history, save project details for faster consultations, or sign in with your verified administrator account.
            </p>

            <ul className="space-y-3.5 text-sm text-slate-200">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#12C8D5] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Track SEO audit kits, templates &amp; bundle orders</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#12C8D5] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Faster pre-filled checkout &amp; inquiry submissions</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#12C8D5] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Protected by Firebase Authentication &amp; security rules</span>
              </li>
            </ul>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 text-xs text-slate-400 flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-[#12C8D5]" aria-hidden="true" />
            <span>Need admin access? Use your authorized Google account.</span>
          </div>
        </div>

        {/* Right form panel */}
        <div className="order-1 lg:order-2 lg:col-span-7 p-8 lg:p-10">
          <div className="flex border-b border-slate-200 mb-6" role="tablist" aria-label="Account access mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'border-[#7047EB] text-[#101B3D]'
                  : 'border-transparent text-slate-500 hover:text-[#101B3D]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => switchMode('signup')}
              className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                mode === 'signup'
                  ? 'border-[#7047EB] text-[#101B3D]'
                  : 'border-transparent text-slate-500 hover:text-[#101B3D]'
              }`}
            >
              Create Account
            </button>
          </div>

          {statusMessage && (
            <div
              role="status"
              className="mb-5 px-4 py-3 rounded-lg bg-[#12C8D5]/10 border border-[#12C8D5]/40 text-sm text-[#101B3D]"
            >
              {statusMessage}
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-medium text-[#101B3D] mb-1.5">
                  Full Name *
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white border border-slate-300 text-[#101B3D] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
                />
                {fieldErrors.displayName && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.displayName}</p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-[#101B3D] mb-1.5">
                Email Address *
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white border border-slate-300 text-[#101B3D] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
              )}
            </div>

            {mode !== 'reset' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="auth-password" className="block text-xs font-medium text-[#101B3D]">
                    Password *
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('reset')}
                      className="text-xs font-medium text-[#7047EB] hover:text-[#101B3D] cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                    className="w-full px-3.5 py-2.5 pr-10 text-sm rounded-lg bg-white border border-slate-300 text-[#101B3D] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#101B3D] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.password}</p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {mode === 'login'
                ? 'Sign In'
                : mode === 'signup'
                ? 'Create Account'
                : 'Send Reset Link'}
            </button>
          </form>

          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="mt-4 text-xs font-medium text-slate-500 hover:text-[#101B3D] cursor-pointer"
            >
              ← Back to Sign In
            </button>
          )}

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs text-slate-400">or continue with</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <button
            type="button"
            disabled={googleBusy}
            onClick={() => void handleGoogleSignIn()}
            className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-5 text-sm font-semibold text-[#101B3D] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {googleBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <span
                aria-hidden="true"
                className="w-4 h-4 rounded-full bg-[#101B3D] text-white text-[10px] font-bold flex items-center justify-center"
              >
                G
              </span>
            )}
            Continue with Google
          </button>

          <p className="mt-6 text-xs text-center text-slate-500">
            By continuing, you agree to our{' '}
            <button
              type="button"
              onClick={() => onNavigate('/terms-and-conditions')}
              className="underline hover:text-[#101B3D] cursor-pointer"
            >
              Terms
            </button>{' '}
            and{' '}
            <button
              type="button"
              onClick={() => onNavigate('/privacy-policy')}
              className="underline hover:text-[#101B3D] cursor-pointer"
            >
              Privacy Policy
            </button>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
