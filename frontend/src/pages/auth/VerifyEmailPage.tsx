import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, ShieldCheck, ArrowRight } from 'lucide-react';

export const VerifyEmailPage: React.FC = () => {
  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center space-y-6 glass-panel p-8 sm:p-10 rounded-3xl shadow-2xl border border-white">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle className="w-9 h-9" />
        </div>

        <h2 className="font-display font-extrabold text-2xl text-[#172746]">
          Account Verified
        </h2>

        <p className="text-sm text-[#485c96] leading-relaxed">
          Your student account has been successfully authenticated. You can now configure your academic profile to unlock personalized scholarship eligibility matching.
        </p>

        <div className="pt-2">
          <Link
            to="/onboarding"
            className="w-full py-3 px-6 rounded-xl bg-[#263B73] hover:bg-[#1a2b54] text-white font-bold text-sm shadow-md inline-flex items-center justify-center space-x-2"
          >
            <span>Proceed to Student Onboarding</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
