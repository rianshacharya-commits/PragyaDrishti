import React, { useState } from 'react';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  Activity,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import { useAuth, AUTHORIZED_ADMIN_EMAIL } from '../context/AuthContext';
import { SmartCampusBackground } from './SmartCampusBackground';

export const AuthScreen: React.FC = () => {
  const {
    signInWithEmail,
    signInWithGoogleProvider,
    sendPasswordReset,
    accessDeniedError,
    clearAccessDeniedError,
  } = useAuth();

  const [email, setEmail] = useState(AUTHORIZED_ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState(AUTHORIZED_ADMIN_EMAIL);
  const [isResetting, setIsResetting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    clearAccessDeniedError();

    if (!email.trim()) {
      setErrorMessage('Please enter the administrator email.');
      return;
    }

    if (!password) {
      setErrorMessage('Please enter the administrator password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await signInWithEmail(email, password);
      if (!res.success && res.error) {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage('Authentication service is currently unavailable. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    clearAccessDeniedError();
    setIsGoogleSubmitting(true);

    try {
      const res = await signInWithGoogleProvider();
      if (!res.success && res.error) {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage('Authentication service is currently unavailable. Please try again.');
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setIsResetting(true);
    try {
      const res = await sendPasswordReset(resetEmail);
      if (res.success) {
        setInfoMessage(res.message || 'Password reset link sent.');
        setShowForgotModal(false);
      } else {
        setErrorMessage(res.error || 'Unable to send reset email.');
      }
    } finally {
      setIsResetting(false);
    }
  };

  const displayedError = accessDeniedError || errorMessage;

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 bg-[#EBF3FB] text-slate-800 font-['Plus_Jakarta_Sans',sans-serif] overflow-hidden select-none">
      {/* Background Animated Atmosphere */}
      <SmartCampusBackground />

      {/* Main Glassmorphic Admin Card */}
      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white/95 backdrop-blur-2xl border border-teal-200/90 shadow-[0_24px_60px_rgba(20,184,166,0.18)] p-6 sm:p-8 text-slate-800 overflow-hidden animate-fade-in">
        {/* Top Cyan Shimmer Border */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-teal-400 to-transparent opacity-90 shadow-xs" />

        {/* Brand Header */}
        <div className="text-center pb-5 border-b border-teal-100">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal-50 border border-teal-300 p-[1.5px] shadow-sm mb-3">
            <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center">
              <Activity className="w-7 h-7 text-teal-600" />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            <span className="bg-gradient-to-r from-teal-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent">
              PragyaDrishti
            </span>
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Facility Intelligence &amp; Decision Support Platform
          </p>

          {/* Subtitle Badge */}
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-[10px] sm:text-[11px] font-extrabold tracking-widest uppercase">
            <Lock className="w-3 h-3 text-teal-600" />
            <span>AUTHORIZED ADMIN ACCESS ONLY</span>
          </div>
        </div>

        {/* Notice: Internal Facility Management Only */}
        <div className="mt-4 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-center">
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Strict private infrastructure system. Public registration is permanently disabled.
          </p>
        </div>

        {/* Informational Success Banner */}
        {infoMessage && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs flex items-center gap-2 animate-fade-in shadow-inner">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{infoMessage}</span>
          </div>
        )}

        {/* Error / Access Denied Banner */}
        {displayedError && (
          <div
            id="auth-error-banner"
            className="mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs flex items-start gap-2.5 animate-fade-in shadow-inner"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold leading-relaxed">{displayedError}</span>
            </div>
          </div>
        )}

        {/* Admin Login Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Gmail / Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-teal-600">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="admin-email-input"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                  clearAccessDeniedError();
                }}
                placeholder="name@organization.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-teal-400 focus:border-teal-500 focus:ring-1 focus:ring-teal-400 text-slate-900 placeholder-slate-400 text-xs focus:outline-none transition-all font-mono"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-[11px] text-teal-700 hover:underline font-semibold cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-teal-600">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="admin-password-input"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                  clearAccessDeniedError();
                }}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-teal-400 focus:border-teal-500 focus:ring-1 focus:ring-teal-400 text-slate-900 placeholder-slate-400 text-xs focus:outline-none transition-all font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Primary Action: Sign In */}
          <button
            id="admin-signin-btn"
            type="submit"
            disabled={isSubmitting || isGoogleSubmitting}
            className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-teal-500 via-teal-600 to-cyan-600 hover:brightness-105 active:scale-[0.99] text-white text-xs font-extrabold uppercase tracking-wider shadow-md shadow-teal-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Authenticating administrator…</span>
              </div>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                <span>Sign In to Admin Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">
            OR
          </span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        {/* Sign In through Google */}
        <button
          id="admin-google-signin-btn"
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isSubmitting || isGoogleSubmitting}
          className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 hover:border-teal-400 shadow-xs font-bold text-xs flex items-center justify-center gap-2.5 transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
        >
          {isGoogleSubmitting ? (
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
              <span>Verifying Google Administrator Account…</span>
            </div>
          ) : (
            <>
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Sign In with Google</span>
            </>
          )}
        </button>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in"
          onClick={() => setShowForgotModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-white border border-slate-200 p-6 text-slate-800 shadow-2xl relative"
          >
            <h3 className="text-base font-bold text-slate-900 mb-1">Reset Password</h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter the authorized administrator email to receive a password reset link.
            </p>
            <form onSubmit={handleForgotPasswordSubmit} className="space-y-3">
              <div>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 focus:border-teal-500 text-xs text-slate-900 placeholder-slate-400 focus:outline-none font-mono"
                  placeholder="admin@organization.com"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isResetting}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white text-xs font-bold cursor-pointer hover:brightness-105 disabled:opacity-50"
                >
                  {isResetting ? 'Sending...' : 'Send Reset Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
