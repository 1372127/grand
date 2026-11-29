import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  User,
  Phone,
  Lock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Users,
  Send
} from 'lucide-react';
import vipMembershipCardImg from '../../assets/images/vip_membership_card_1795369722860.jpg';
import { GrandVipLogo } from '../common/GrandVipLogo';

interface LoginPageProps {
  onSuccess?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess }) => {
  const { login, register, systemSettings } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [bgError, setBgError] = useState(false);

  // Form inputs
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [refCode, setRefCode] = useState('');

  // Status & Feedback
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Auto-fill referral code from URL query param if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      setRefCode(ref);
      setMode('register');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (mode === 'register') {
      if (password.length < 4) {
        setError('Password must be at least 4 characters long.');
        return;
      }
      if (confirmPassword && password !== confirmPassword) {
        setError('Passwords do not match. Please re-enter.');
        return;
      }
    }

    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await login(username, password);
        if (res.success) {
          setSuccess(res.message);
          if (onSuccess) onSuccess();
        } else {
          setError(res.message);
        }
      } else {
        const res = await register(username, phone, '', password, refCode);
        if (res.success) {
          setSuccess(res.message);
          if (onSuccess) onSuccess();
        } else {
          setError(res.message);
        }
      }
    } catch {
      setError('Network communication error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#090C11] text-slate-100 flex flex-col justify-between overflow-x-hidden">
      {/* Full-bleed Background Picture with Measured Contrast Scrim */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {!bgError && (
          <img
            src={vipMembershipCardImg}
            alt="Grand VIP membership background"
            referrerPolicy="no-referrer"
            onError={() => setBgError(true)}
            className="w-full h-full object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#090C11]/80 via-[#090C11]/70 to-[#090C11]/90" />
      </div>

      {/* Minimal Top Bar */}
      <header className="relative z-10 w-full border-b border-white/[0.08] bg-[#090C11]/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <GrandVipLogo size="md" />

          <a
            href={systemSettings.telegramChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-slate-300 hover:text-amber-400 transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5 text-amber-400" />
            <span>Telegram Support</span>
          </a>
        </div>
      </header>

      {/* Centered Login / Create Account Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <div className="w-full max-w-md p-5 sm:p-8 rounded-xl bg-[#111620]/90 backdrop-blur-xl border border-white/[0.12] shadow-2xl">
          <div className="mb-5 flex items-center gap-3.5">
            <GrandVipLogo size="lg" />
            <div className="space-y-0.5 min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-white font-display tracking-tight">
                {mode === 'login' ? 'Sign in to Grand VIP' : 'Create your account'}
              </h1>
              <p className="text-xs text-slate-400">
                {mode === 'login'
                  ? 'Access your balance, 24-hour daily claims, and products.'
                  : 'Register with your phone number to activate a product.'}
              </p>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#090C11]/90 border border-white/[0.08] mb-5">
            <button
              id="tab-signin"
              type="button"
              onClick={() => { setMode('login'); setError(null); setSuccess(null); }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-[#1B2230] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              id="tab-register"
              type="button"
              onClick={() => { setMode('register'); setError(null); setSuccess(null); }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                mode === 'register'
                  ? 'bg-[#1B2230] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="p-3 mb-4 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="p-3 mb-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            <div className="space-y-1.5">
              <label htmlFor="login-username" className="text-slate-300 font-medium text-xs block">
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="login-username"
                  type="text"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder={mode === 'login' ? 'Enter username or phone' : 'Choose a username'}
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#090C11]/90 border border-white/[0.1] text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div className="space-y-1.5">
                <label htmlFor="register-phone" className="text-slate-300 font-medium text-xs block">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="register-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="0911000000"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#090C11]/90 border border-white/[0.1] text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-500 transition-colors font-mono"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="text-slate-300 font-medium text-xs block">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 rounded-lg bg-[#090C11]/90 border border-white/[0.1] text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-500 transition-colors font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <>
                <div className="space-y-1.5">
                  <label htmlFor="register-confirm-password" className="text-slate-300 font-medium text-xs block">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="register-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#090C11]/90 border border-white/[0.1] text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-500 transition-colors font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="register-refcode" className="text-slate-300 font-medium text-xs flex items-center justify-between">
                    <span>Referral Code</span>
                    <span className="text-slate-500 font-normal">Optional</span>
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="register-refcode"
                      type="text"
                      value={refCode}
                      onChange={e => setRefCode(e.target.value)}
                      placeholder="Enter referral code"
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#090C11]/90 border border-white/[0.1] text-white text-sm uppercase placeholder:text-slate-500 focus:outline-none focus:border-amber-500 transition-colors font-mono"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <span>{loading ? 'Processing...' : (mode === 'login' ? 'Sign In' : 'Create Account')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-white/[0.08] text-center">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError(null);
                setSuccess(null);
              }}
              className="text-xs text-slate-400 hover:text-amber-400 transition-colors"
            >
              {mode === 'login' ? (
                <>Don&apos;t have an account? <span className="text-amber-400 font-semibold">Create one</span></>
              ) : (
                <>Already have an account? <span className="text-amber-400 font-semibold">Sign In</span></>
              )}
            </button>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 w-full py-4 text-center text-xs text-slate-400">
        <span>&copy; {new Date().getFullYear()} Grand VIP</span>
      </footer>
    </div>
  );
};
