import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Sparkles, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const OAuthCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithGoogle } = useAuth();

  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const processedRef = useRef(false);

  useEffect(() => {
    // Prevent duplicate execution from React 18 StrictMode mount/remount
    if (processedRef.current) return;
    processedRef.current = true;

    const code = searchParams.get('code');
    const stateParam = searchParams.get('state');
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');

    // Immediately scrub authorization code & state from URL bar/history (Requirement 8)
    try {
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch {
      // Ignore
    }

    if (error) {
      setStatus('error');
      setErrorMessage(
        error === 'access_denied'
          ? 'Google Sign-In was cancelled or access was denied.'
          : errorDescription || error || 'Google authentication failed.'
      );
      return;
    }

    // CSRF State Validation (Requirement 6)
    const storedState = sessionStorage.getItem('oauth_state');
    if (storedState) {
      sessionStorage.removeItem('oauth_state');
      if (stateParam && storedState !== stateParam) {
        setStatus('error');
        setErrorMessage('Security verification failed: OAuth state parameter mismatch (potential CSRF). Please try signing in again.');
        return;
      }
    }

    if (!code) {
      setStatus('error');
      setErrorMessage('No authorization code was returned from Google.');
      return;
    }

    const exchangeCode = async () => {
      try {
        const redirectUri = `${window.location.origin}/auth/callback`;
        await loginWithGoogle({ code, redirect_uri: redirectUri, state: stateParam || undefined });
        setStatus('success');
        setTimeout(() => {
          navigate('/dashboard');
        }, 1200);
      } catch (err: any) {
        console.error('Google OAuth code exchange error:', err);
        setStatus('error');
        setErrorMessage(
          err?.message || 'Failed to exchange authorization code with ScholarSetu. Please try again.'
        );
      }
    };

    exchangeCode();
  }, [searchParams, loginWithGoogle, navigate]);

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full glass-panel p-8 sm:p-10 rounded-3xl shadow-2xl border border-white text-center space-y-6 relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-[#8798F7]/25 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-[#65CFC3]/25 rounded-full blur-2xl pointer-events-none" />

        {status === 'verifying' && (
          <div className="space-y-4 relative z-10 animate-in fade-in">
            <div className="inline-flex p-4 rounded-2xl bg-gradient-to-tr from-[#263B73] to-[#8798F7] text-white shadow-lg shadow-[#8798F7]/20">
              <div className="w-8 h-8 border-3 border-white/30 border-t-white rounded-full animate-spin" />
            </div>
            <h2 className="font-display font-extrabold text-2xl text-[#172746]">
              Authenticating with Google
            </h2>
            <p className="text-xs sm:text-sm text-[#485c96] max-w-xs mx-auto">
              Verifying your official Google identity and preparing your verified student workspace...
            </p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4 relative z-10 animate-in fade-in">
            <div className="inline-flex p-4 rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="font-display font-extrabold text-2xl text-[#172746]">
              Welcome to ScholarSetu!
            </h2>
            <p className="text-xs sm:text-sm text-emerald-700 font-medium">
              Google authentication successful. Redirecting to your dashboard...
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-5 relative z-10 animate-in fade-in">
            <div className="inline-flex p-4 rounded-2xl bg-rose-500 text-white shadow-lg shadow-rose-500/20">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h2 className="font-display font-extrabold text-2xl text-[#172746]">
              Google Authentication Failed
            </h2>
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs text-left">
              <span>{errorMessage}</span>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link
                to="/login"
                className="px-6 py-2.5 bg-[#263B73] hover:bg-[#1a2b54] text-white font-bold text-xs rounded-xl shadow-md transition inline-flex items-center gap-1.5"
              >
                <span>Return to Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OAuthCallbackPage;
