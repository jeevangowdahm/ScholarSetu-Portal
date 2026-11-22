import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, ExternalLink, Heart, Info } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gradient-to-b from-white/60 to-[#DCEAFF]/40 border-t border-[#A9C8FF]/40 pt-16 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#A9C8FF]/30">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#263B73] via-[#8798F7] to-[#65CFC3] flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="font-display font-bold text-2xl text-[#172746]">
                Scholar<span className="text-[#8798F7]">Setu</span>
              </span>
            </Link>
            <p className="text-sm text-[#485c96] leading-relaxed">
              India's premier scholarship intelligence platform, providing verified scheme discovery, deterministic eligibility evaluation, and grounded guidance.
            </p>
            <div className="flex items-center space-x-2 text-xs text-[#145A53] bg-[#65CFC3]/20 px-3 py-1.5 rounded-full border border-[#65CFC3]/30 w-fit">
              <ShieldCheck className="w-4 h-4 text-[#145A53]" />
              <span className="font-semibold">32 Verified Official Circulars</span>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="font-display font-bold text-[#172746] text-base mb-4">Core Platform</h4>
            <ul className="space-y-2.5 text-sm text-[#485c96]">
              <li>
                <Link to="/scholarships" className="hover:text-[#263B73] transition-colors">
                  Scholarship Discovery
                </Link>
              </li>
              <li>
                <Link to="/eligibility" className="hover:text-[#263B73] transition-colors">
                  Deterministic Eligibility
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-[#263B73] transition-colors">
                  Scheme Comparator
                </Link>
              </li>
              <li>
                <Link to="/vault" className="hover:text-[#263B73] transition-colors">
                  Encrypted Document Vault
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#263B73] transition-colors">
                  Student Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Official Portals */}
          <div>
            <h4 className="font-display font-bold text-[#172746] text-base mb-4">National Portals</h4>
            <ul className="space-y-2.5 text-sm text-[#485c96]">
              <li>
                <a
                  href="https://scholarships.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-1.5 hover:text-[#263B73] transition-colors"
                >
                  <span>National Scholarship Portal (NSP)</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              </li>
              <li>
                <a
                  href="https://ssp.postmatric.karnataka.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-1.5 hover:text-[#263B73] transition-colors"
                >
                  <span>SSP Karnataka</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.education.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-1.5 hover:text-[#263B73] transition-colors"
                >
                  <span>Ministry of Education (MoE)</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              </li>
              <li>
                <a
                  href="https://socialjustice.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-1.5 hover:text-[#263B73] transition-colors"
                >
                  <span>MoSJE Welfare Schemes</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              </li>
            </ul>
          </div>

          {/* Trust & Transparency */}
          <div>
            <h4 className="font-display font-bold text-[#172746] text-base mb-4">Legal & Support</h4>
            <ul className="space-y-2.5 text-sm text-[#485c96]">
              <li>
                <Link to="/support" className="hover:text-[#263B73] transition-colors">
                  Help & Grievance Center
                </Link>
              </li>
              <li>
                <Link to="/support" className="hover:text-[#263B73] transition-colors">
                  Official Helplines
                </Link>
              </li>
              <li>
                <span className="text-xs text-[#757681] block pt-2 leading-relaxed">
                  ScholarSetu AI is an independent scholarship guidance and matching platform. Scheme awards and fund disbursements are strictly administered by respective Ministries and State Departments.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#757681] space-y-4 sm:space-y-0">
          <p>© {new Date().getFullYear()} ScholarSetu AI. Designed with Arctic Aurora Glassmorphism.</p>
          <div className="flex items-center space-x-6">
            <span>Deterministic Rules v2.1</span>
            <span>Zero Hallucinations Guarantee</span>
            <span>AES-256 Encrypted</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
