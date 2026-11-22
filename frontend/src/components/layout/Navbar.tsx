import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Compass,
  CheckCircle,
  FolderLock,
  User,
  LogOut,
  Bell,
  Menu,
  X,
  Search,
  Sparkles,
  Layers,
  HelpCircle,
  Bookmark,
  Globe,
  ChevronDown,
  Building2,
  GraduationCap,
  ShieldCheck,
  Award,
} from 'lucide-react';
import api from '../../services/api';
import { ScholarSetuLogo } from '../common/ScholarSetuLogo';
import { useTranslation } from '../../i18n/translations';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
];

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, currentLang, setLanguage } = useTranslation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [discoverDropdownOpen, setDiscoverDropdownOpen] = useState(false);

  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
        setLangDropdownOpen(false);
        setDiscoverDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setUserDropdownOpen(false);
        setLangDropdownOpen(false);
        setDiscoverDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Fetch unread notifications count if user is logged in
  useEffect(() => {
    if (user) {
      api.get<any>('/api/v1/misc/notifications?is_read=false')
        .then((res) => {
          const count = res?.unread_count ?? (Array.isArray(res?.data) ? res.data.length : 0);
          setUnreadNotifications(count);
        })
        .catch(() => {});
    }
  }, [user, location.pathname]);

  const handleSelectLanguage = (code: string) => {
    setLanguage(code as any);
    setLangDropdownOpen(false);
  };

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  const selectedLangObj = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200 shadow-xs transition-all" ref={dropdownRef}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo with Official Animated Arctic Aurora Emblem */}
        <Link to="/" className="flex items-center group">
          <ScholarSetuLogo size="md" />
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-1">
          {/* Discover Multi-category Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setDiscoverDropdownOpen(!discoverDropdownOpen);
                setUserDropdownOpen(false);
                setLangDropdownOpen(false);
              }}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-1.5 ${
                isActive('/scholarships') || isActive('/study-abroad') || isActive('/fellowships') || isActive('/colleges')
                  ? 'bg-[#263B73] text-white shadow-sm'
                  : 'text-[#263B73] hover:bg-slate-100'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>{t('discover')}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {discoverDropdownOpen && (
              <div
                style={{ backgroundColor: '#ffffff', opacity: 1, isolation: 'isolate' }}
                className="absolute left-0 mt-2 w-64 rounded-2xl bg-white shadow-[0_20px_50px_rgba(0,0,0,0.25)] border border-slate-200 p-2 z-[999] ring-1 ring-slate-900/10 animate-in fade-in slide-in-from-top-2"
              >
                <Link
                  to="/scholarships"
                  onClick={() => setDiscoverDropdownOpen(false)}
                  className="flex items-center space-x-3 p-2.5 rounded-xl hover:bg-slate-50 text-navy transition"
                >
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <div>
                    <span className="block text-xs font-bold">{t('govSchemes')}</span>
                    <span className="block text-[10px] text-slate-500">{t('govSchemesDesc')}</span>
                  </div>
                </Link>

                <Link
                  to="/scholarships/private"
                  onClick={() => setDiscoverDropdownOpen(false)}
                  className="flex items-center space-x-3 p-2.5 rounded-xl hover:bg-slate-50 text-navy transition"
                >
                  <Building2 className="w-5 h-5 text-aurora-purple" />
                  <div>
                    <span className="block text-xs font-bold">{t('privateCsr')}</span>
                    <span className="block text-[10px] text-slate-500">{t('privateCsrDesc')}</span>
                  </div>
                </Link>

                <Link
                  to="/study-abroad"
                  onClick={() => setDiscoverDropdownOpen(false)}
                  className="flex items-center space-x-3 p-2.5 rounded-xl hover:bg-slate-50 text-navy transition"
                >
                  <GraduationCap className="w-5 h-5 text-aurora-cyan-dark" />
                  <div>
                    <span className="block text-xs font-bold">{t('studyAbroad')}</span>
                    <span className="block text-[10px] text-slate-500">{t('studyAbroadDesc')}</span>
                  </div>
                </Link>

                <Link
                  to="/fellowships"
                  onClick={() => setDiscoverDropdownOpen(false)}
                  className="flex items-center space-x-3 p-2.5 rounded-xl hover:bg-slate-50 text-navy transition"
                >
                  <Sparkles className="w-5 h-5 text-amber-600" />
                  <div>
                    <span className="block text-xs font-bold">Research & Fellowships</span>
                    <span className="block text-[10px] text-slate-500">PhD & Postdoctoral Grants</span>
                  </div>
                </Link>

                <Link
                  to="/colleges"
                  onClick={() => setDiscoverDropdownOpen(false)}
                  className="flex items-center space-x-3 p-2.5 rounded-xl hover:bg-slate-50 text-navy transition border-t border-slate-100 mt-1 pt-2"
                >
                  <Award className="w-5 h-5 text-indigo-600" />
                  <div>
                    <span className="block text-xs font-bold">{t('colleges')}</span>
                    <span className="block text-[10px] text-slate-500">{t('collegesDesc')}</span>
                  </div>
                </Link>
              </div>
            )}
          </div>

          <Link
            to="/eligibility"
            className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-1.5 ${
              isActive('/eligibility')
                ? 'bg-[#263B73] text-white shadow-sm'
                : 'text-[#263B73] hover:bg-slate-100'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            <span>{t('eligibilityEngine')}</span>
          </Link>

          <Link
            to="/compare"
            className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-1.5 ${
              isActive('/compare')
                ? 'bg-[#263B73] text-white shadow-sm'
                : 'text-[#263B73] hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>{t('compare')}</span>
          </Link>

          {user && (
            <>
              <Link
                to="/dashboard"
                className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                  isActive('/dashboard')
                    ? 'bg-[#263B73] text-white shadow-sm'
                    : 'text-[#263B73] hover:bg-slate-100'
                }`}
              >
                {t('dashboard')}
              </Link>

              <Link
                to="/vault"
                className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-1.5 ${
                  isActive('/vault')
                    ? 'bg-[#263B73] text-white shadow-sm'
                    : 'text-[#263B73] hover:bg-slate-100'
                }`}
              >
                <FolderLock className="w-4 h-4" />
                <span>{t('vault')}</span>
              </Link>

              <Link
                to="/saved"
                className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-1.5 ${
                  isActive('/saved')
                    ? 'bg-[#263B73] text-white shadow-sm'
                    : 'text-[#263B73] hover:bg-slate-100'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>{t('saved')}</span>
              </Link>
            </>
          )}

          <Link
            to="/support"
            className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-1.5 ${
              isActive('/support')
                ? 'bg-[#263B73] text-white shadow-sm'
                : 'text-[#263B73] hover:bg-slate-100'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>{t('support')}</span>
          </Link>
        </nav>

        {/* Right Tools: Language Picker, Notifications & User Dropdown */}
        <div className="hidden md:flex items-center space-x-2.5">
          
          {/* Language Selector */}
          <div className="relative">
            <button
              onClick={() => {
                setLangDropdownOpen(!langDropdownOpen);
                setUserDropdownOpen(false);
                setDiscoverDropdownOpen(false);
              }}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition text-xs font-semibold text-navy shadow-xs"
              title="Select Language"
            >
              <Globe className="w-3.5 h-3.5 text-aurora-purple" />
              <span>{selectedLangObj.native}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {langDropdownOpen && (
              <div
                style={{ backgroundColor: '#ffffff', opacity: 1, isolation: 'isolate' }}
                className="absolute right-0 mt-2 w-48 rounded-2xl bg-white shadow-[0_20px_50px_rgba(0,0,0,0.25)] border border-slate-200 p-2 z-[999] ring-1 ring-slate-900/10 animate-in fade-in slide-in-from-top-2 max-h-72 overflow-y-auto"
              >
                <span className="block px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Indian Languages
                </span>
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => handleSelectLanguage(l.code)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                      currentLang === l.code
                        ? 'bg-aurora-purple/15 text-aurora-purple'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{l.native}</span>
                    <span className="text-[10px] text-slate-400">{l.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Logged In / Out */}
          {user ? (
            <>
              {/* Notifications Icon Button */}
              <Link
                to="/notifications"
                className="relative p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-navy transition shadow-xs"
                title="Notifications"
              >
                <Bell className="w-4 h-4 text-slate-600" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                    {unreadNotifications}
                  </span>
                )}
              </Link>

              {/* User Avatar & Dropdown */}
              <div className="relative">
                <button
                  onClick={() => {
                    setUserDropdownOpen(!userDropdownOpen);
                    setLangDropdownOpen(false);
                    setDiscoverDropdownOpen(false);
                  }}
                  className="flex items-center space-x-2 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 transition shadow-xs"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#263B73] to-[#8798F7] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {user.full_name?.charAt(0) || 'U'}
                  </div>
                  <span className="text-xs font-bold text-[#172746] max-w-[110px] truncate">
                    {user.full_name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* SOLID HIGH-CONTRAST DROPDOWN (PREVENTS BLEEDING & MERGING) */}
                {userDropdownOpen && (
                  <div
                    style={{ backgroundColor: '#ffffff', opacity: 1, isolation: 'isolate' }}
                    className="absolute right-0 mt-2 w-64 rounded-2xl bg-white shadow-[0_20px_50px_rgba(0,0,0,0.25)] border border-slate-200 p-2 z-[999] ring-1 ring-slate-900/10 animate-in fade-in slide-in-from-top-2"
                  >
                    <div className="px-3 py-2.5 border-b border-slate-100 mb-1 bg-slate-50 rounded-xl">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t('signedInAs')}</p>
                      <p className="text-xs font-bold text-navy truncate">{user.email}</p>
                    </div>

                    <Link
                      to="/dashboard"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center space-x-2.5 px-3 py-2 text-xs font-semibold rounded-xl hover:bg-slate-100 text-navy transition"
                    >
                      <Layers className="w-4 h-4 text-aurora-purple" />
                      <span>{t('dashboard')}</span>
                    </Link>

                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center space-x-2.5 px-3 py-2 text-xs font-semibold rounded-xl hover:bg-slate-100 text-navy transition"
                    >
                      <User className="w-4 h-4 text-aurora-purple" />
                      <span>{t('profile')}</span>
                    </Link>

                    <Link
                      to="/vault"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center space-x-2.5 px-3 py-2 text-xs font-semibold rounded-xl hover:bg-slate-100 text-navy transition"
                    >
                      <FolderLock className="w-4 h-4 text-aurora-cyan-dark" />
                      <span>{t('vault')}</span>
                    </Link>

                    <Link
                      to="/applications"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center space-x-2.5 px-3 py-2 text-xs font-semibold rounded-xl hover:bg-slate-100 text-navy transition"
                    >
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span>{t('applications')}</span>
                    </Link>

                    <Link
                      to="/notifications"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center space-x-2.5 px-3 py-2 text-xs font-semibold rounded-xl hover:bg-slate-100 text-navy transition"
                    >
                      <Bell className="w-4 h-4 text-aurora-purple" />
                      <span>{t('notifications')}</span>
                      {unreadNotifications > 0 && (
                        <span className="ml-auto px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                          {unreadNotifications}
                        </span>
                      )}
                    </Link>

                    <div className="border-t border-slate-100 my-1"></div>

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-bold rounded-xl text-rose-600 hover:bg-rose-50 text-left transition"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t('signOut')}</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-bold text-navy hover:bg-slate-100 rounded-xl transition"
              >
                {t('signIn')}
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-xs font-bold text-white bg-navy hover:bg-navy/90 rounded-xl shadow-xs transition"
              >
                {t('getStarted')}
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="lg:hidden flex items-center space-x-2">
          {user && (
            <Link
              to="/notifications"
              className="relative p-2 rounded-xl text-navy hover:bg-slate-100"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full"></span>
              )}
            </Link>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-navy hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top-4 shadow-xl">
          <Link
            to="/scholarships"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-bold text-navy hover:bg-slate-50"
          >
            {t('govSchemes')}
          </Link>
          <Link
            to="/scholarships/private"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-bold text-navy hover:bg-slate-50"
          >
            {t('privateCsr')}
          </Link>
          <Link
            to="/study-abroad"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-bold text-navy hover:bg-slate-50"
          >
            {t('studyAbroad')}
          </Link>
          <Link
            to="/colleges"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-bold text-navy hover:bg-slate-50"
          >
            {t('colleges')}
          </Link>
          <Link
            to="/eligibility"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-bold text-navy hover:bg-slate-50"
          >
            {t('eligibilityEngine')}
          </Link>
          <Link
            to="/compare"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-bold text-navy hover:bg-slate-50"
          >
            {t('compare')}
          </Link>
          {user ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-bold text-navy hover:bg-slate-50"
              >
                {t('dashboard')}
              </Link>
              <Link
                to="/vault"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-bold text-navy hover:bg-slate-50"
              >
                {t('vault')}
              </Link>
              <Link
                to="/applications"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-bold text-navy hover:bg-slate-50"
              >
                {t('applications')}
              </Link>
              <Link
                to="/saved"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-bold text-navy hover:bg-slate-50"
              >
                {t('saved')}
              </Link>
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-bold text-navy hover:bg-slate-50"
              >
                {t('profile')}
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                  navigate('/');
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50"
              >
                {t('signOut')}
              </button>
            </>
          ) : (
            <div className="pt-2 flex flex-col space-y-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl border border-slate-200 text-navy font-bold text-xs"
              >
                {t('signIn')}
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-navy text-white font-bold text-xs shadow-xs"
              >
                {t('getStarted')}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
