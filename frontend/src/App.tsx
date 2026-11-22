import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { SaarthiFloatingDrawer } from './components/saarthi/SaarthiFloatingDrawer';

// Pages
import { LandingPage } from './pages/LandingPage';
import { ScholarshipsDiscoveryPage } from './pages/ScholarshipsDiscoveryPage';
import { ScholarshipDetailPage } from './pages/ScholarshipDetailPage';
import { EligibilityCheckerPage } from './pages/EligibilityCheckerPage';
import { ScholarshipComparatorPage } from './pages/ScholarshipComparatorPage';
import { SavedScholarshipsPage } from './pages/SavedScholarshipsPage';
import { ApplicationTrackerPage } from './pages/ApplicationTrackerPage';
import { DocumentVaultPage } from './pages/DocumentVaultPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { SupportPage } from './pages/SupportPage';
import { DashboardPage } from './pages/DashboardPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { PrivateScholarshipsPage } from './pages/PrivateScholarshipsPage';
import { StudyAbroadPage } from './pages/StudyAbroadPage';
import { CollegesDiscoveryPage } from './pages/CollegesDiscoveryPage';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage';
import { OAuthCallbackPage } from './pages/auth/OAuthCallbackPage';

// Protected Route Guard
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-aurora-purple/30 border-t-aurora-purple rounded-full animate-spin"></div>
          <span className="text-xs font-semibold text-slate-500">Checking credentials...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }

  return <>{children}</>;
};

// Public-only Auth Route Guard (redirects already-logged-in users to /dashboard)
const PublicAuthRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-8 h-8 border-3 border-[#8798F7]/30 border-t-[#263B73] rounded-full animate-spin"></div>
      </div>
    );
  }
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

// Layout Shell to conditionally show/hide Navbar/Footer
const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const isAuthRoute = [
    '/login',
    '/auth/login',
    '/register',
    '/auth/register',
    '/forgot-password',
    '/auth/forgot-password',
    '/verify-email',
    '/auth/verify-email',
    '/auth/callback',
  ].includes(location.pathname);

  return (
    <div className="min-h-screen flex flex-col bg-background text-navy antialiased selection:bg-aurora-purple selection:text-white">
      <Navbar />
      <main className="flex-1">{children}</main>
      {!isAuthRoute && <Footer />}
      <SaarthiFloatingDrawer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <AppShell>
          <Routes>
            {/* Public Discovery & Content Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/scholarships" element={<ScholarshipsDiscoveryPage />} />
            <Route path="/scholarships/india" element={<ScholarshipsDiscoveryPage />} />
            <Route path="/scholarships/private" element={<PrivateScholarshipsPage />} />
            <Route path="/study-abroad" element={<StudyAbroadPage />} />
            <Route path="/fellowships" element={<StudyAbroadPage />} />
            <Route path="/colleges" element={<CollegesDiscoveryPage />} />
            <Route path="/institutions" element={<CollegesDiscoveryPage />} />
            <Route path="/scholarships/:id" element={<ScholarshipDetailPage />} />
            <Route path="/eligibility" element={<EligibilityCheckerPage />} />
            <Route path="/compare" element={<ScholarshipComparatorPage />} />
            <Route path="/support" element={<SupportPage />} />

            {/* Auth Routes (Both root and /auth/ prefixes supported) */}
            <Route path="/login" element={<PublicAuthRoute><LoginPage /></PublicAuthRoute>} />
            <Route path="/auth/login" element={<PublicAuthRoute><LoginPage /></PublicAuthRoute>} />
            <Route path="/register" element={<PublicAuthRoute><RegisterPage /></PublicAuthRoute>} />
            <Route path="/auth/register" element={<PublicAuthRoute><RegisterPage /></PublicAuthRoute>} />
            <Route path="/forgot-password" element={<PublicAuthRoute><ForgotPasswordPage /></PublicAuthRoute>} />
            <Route path="/auth/forgot-password" element={<PublicAuthRoute><ForgotPasswordPage /></PublicAuthRoute>} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/auth/verify-email" element={<VerifyEmailPage />} />
            <Route path="/auth/callback" element={<OAuthCallbackPage />} />

            {/* Protected Student Portal Routes */}
            <Route
              path="/onboarding"
              element={
                <ProtectedRoute>
                  <OnboardingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/saved"
              element={
                <ProtectedRoute>
                  <SavedScholarshipsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/applications"
              element={
                <ProtectedRoute>
                  <ApplicationTrackerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vault"
              element={
                <ProtectedRoute>
                  <DocumentVaultPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfileSettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />

            {/* Catch-all redirect to Home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </Router>
    </AuthProvider>
  );
};

export default App;
