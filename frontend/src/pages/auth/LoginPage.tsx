import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck, AlertCircle, KeyRound, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login, verifyMFA, loginWithGoogle, user } = useAuth();
  const navigate = useNavigate();
  const googleBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // MFA Challenge State
  const [mfaPending, setMfaPending] = useState(false);
  const [mfaToken, setMfaToken] = useState('');
  const [totpCode, setTotpCode] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await login(email, password);
      if (res && res.mfa_required) {
        setMfaPending(true);
        setMfaToken(res.mfa_token);
        return;
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to sign in. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await verifyMFA(mfaToken, totpCode.trim());
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid 6-digit authenticator code or recovery code.');
    } finally {
      setIsLoading(false);
    }
  };

  // Initialize official Google Identity Services (One-Tap & rendered button)
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    const initGoogleIdentity = () => {
      if (typeof window !== 'undefined' && (window as any).google?.accounts?.id) {
        try {
          (window as any).google.accounts.id.initialize({
            client_id: clientId,
            callback: async (response: any) => {
              if (response.credential) {
                setIsLoading(true);
                setError(null);
                try {
                  await loginWithGoogle(response.credential);
                  navigate('/dashboard');
                } catch (err: any) {
                  setError(err?.message || 'Google identity verification failed.');
                } finally {
                  setIsLoading(false);
                }
              }
            },
            auto_select: false,
            cancel_on_tap_outside: true,
          });

          if (googleBtnRef.current) {
            googleBtnRef.current.innerHTML = '';
            (window as any).google.accounts.id.renderButton(googleBtnRef.current, {
              theme: 'outline',
              size: 'large',
              width: 320,
              text: 'continue_with',
              shape: 'rectangular',
            });
          }
        } catch (e) {
          console.warn('Google Identity initialization failed:', e);
        }
      }
    };

    if ((window as any).google?.accounts?.id) {
      initGoogleIdentity();
    } else {
      const timer = setTimeout(initGoogleIdentity, 600);
      return () => clearTimeout(timer);
    }
  }, [loginWithGoogle, navigate]);

  const handleGoogleSignInClick = () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setError('Google Sign-In is not configured. Missing VITE_GOOGLE_CLIENT_ID environment variable.');
      return;
    }

    setIsLoading(true);
    setError(null);

    // Cryptographic state validation for CSRF protection (Requirement 6)
    const state = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2) + Date.now().toString(36);
    sessionStorage.setItem('oauth_state', state);

    const redirectUri = `${window.location.origin}/auth/callback`;
    const scope = encodeURIComponent('openid email profile');
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scope}&state=${encodeURIComponent(state)}&access_type=offline&prompt=select_account`;
    window.location.href = googleAuthUrl;
  };

  const handleDemoStudentLogin = async () => {
    setIsLoading(true);
    try {
      const res = await login('student@scholarsetu.edu', 'SecurePassword2026!');
      if (res && res.mfa_required) {
        setMfaPending(true);
        setMfaToken(res.mfa_token);
        return;
      }
      navigate('/dashboard');
    } catch {
      setError('Demo sign-in failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 glass-panel p-8 sm:p-10 rounded-3xl shadow-2xl border border-white relative overflow-hidden">
        {/* Decorative Aurora Glow */}
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-[#8798F7]/25 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-[#65CFC3]/25 rounded-full blur-2xl pointer-events-none" />

        {mfaPending ? (
          /* MFA Verification View */
          <div className="space-y-6 relative z-10 animate-in fade-in slide-in-from-bottom-2">
            <div className="text-center space-y-2">
              <div className="inline-flex p-3 rounded-2xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20 mb-2">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="font-display font-extrabold text-2xl text-[#172746]">
                Two-Factor Security
              </h2>
              <p className="text-xs text-[#485c96]">
                Enter the 6-digit code from your authenticator app (Google Authenticator, Authy) or an emergency recovery code.
              </p>
            </div>

            <form onSubmit={handleMfaSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#263B73] mb-1.5">
                  Verification Code / Recovery Code
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#757681] absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    autoFocus
                    maxLength={16}
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    placeholder="e.g. 123456 or 8-char code"
                    className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-center text-lg font-mono font-bold tracking-widest text-[#172746]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || totpCode.trim().length < 6}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 hover:shadow-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {isLoading ? <span>Verifying...</span> : <span>Verify & Continue</span>}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMfaPending(false);
                  setTotpCode('');
                  setError(null);
                }}
                className="w-full py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center justify-center space-x-1.5 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Email & Password</span>
              </button>
            </form>
          </div>
        ) : (
          /* Normal Login Form */
          <>
            <div className="text-center space-y-2 relative z-10">
              <div className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-[#263B73] to-[#8798F7] text-white shadow-md shadow-[#8798F7]/20 mb-2">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="font-display font-extrabold text-3xl text-[#172746]">
                Welcome Back
              </h2>
              <p className="text-xs sm:text-sm text-[#485c96]">
                Sign in to track verified applications and view matched scholarships
              </p>
            </div>

            {/* Google Identity Services Rendered Container (when GIS ready) */}
            <div ref={googleBtnRef} className="w-full flex justify-center empty:hidden" />

            {/* Real Google OAuth Button (Triggers Google Account Chooser & Auth Callback) */}
            <button
              onClick={handleGoogleSignInClick}
              type="button"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#172746] font-bold text-sm shadow-sm flex items-center justify-center space-x-3 transition-all hover:scale-[1.01] cursor-pointer"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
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
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center my-4">
              <div className="flex-1 border-t border-[#A9C8FF]/40"></div>
              <span className="px-3 text-xs text-[#757681] uppercase font-semibold">Or email</span>
              <div className="flex-1 border-t border-[#A9C8FF]/40"></div>
            </div>

            {/* Email & Password Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#263B73] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#757681] absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@university.edu"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-[#263B73]">
                    Password
                  </label>
                  <Link
                    to="/auth/forgot-password"
                    className="text-xs font-semibold text-[#8798F7] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#757681] absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl glass-input text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-[#757681] hover:text-[#172746]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-[#263B73] hover:bg-[#1a2b54] text-white font-bold text-sm shadow-md shadow-[#263B73]/20 hover:shadow-lg transition-all flex items-center justify-center space-x-2 pt-3"
              >
                {isLoading ? <span>Signing In...</span> : <span>Sign In</span>}
              </button>
            </form>

            <div className="text-center pt-2 space-y-2">
              <p className="text-xs text-[#485c96]">
                Don't have an account yet?{' '}
                <Link to="/auth/register" className="font-bold text-[#263B73] hover:underline">
                  Create an account
                </Link>
              </p>

              <div className="pt-2 border-t border-slate-200/60">
                <button
                  type="button"
                  onClick={handleDemoStudentLogin}
                  disabled={isLoading}
                  className="text-[11px] font-semibold text-slate-400 hover:text-slate-700 transition underline cursor-pointer"
                >
                  Developer quick-test demo (student@scholarsetu.edu)
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
