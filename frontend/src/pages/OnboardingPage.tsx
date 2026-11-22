import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, User, School, MapPin, IndianRupee, Award, Check } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export const OnboardingPage: React.FC = () => {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [state, setState] = useState('Karnataka');
  const [eduLevel, setEduLevel] = useState('Undergraduate');
  const [course, setCourse] = useState('B.Tech Computer Science');
  const [institution, setInstitution] = useState('');
  const [marks, setMarks] = useState('85');
  const [income, setIncome] = useState('300000');
  const [category, setCategory] = useState('General');
  const [gender, setGender] = useState('Female');
  const [isSaving, setIsSaving] = useState(false);

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.put('/api/v1/student/profile', {
        state,
        education_level: eduLevel,
        current_course: course,
        institution,
        academic_score: parseFloat(marks) || 80,
        family_income: parseFloat(income) || 300000,
        caste_category: category,
        gender
      });
      await refreshUser();
      navigate('/dashboard');
    } catch {
      // Continue anyway
      navigate('/dashboard');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full glass-panel p-8 sm:p-10 rounded-3xl shadow-2xl border border-white space-y-8">
        {/* Progress Header */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-[#485c96] uppercase tracking-wider">
            <span>Student Onboarding</span>
            <span>Step {step} of 3</span>
          </div>
          <div className="w-full bg-[#DCEAFF]/60 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#263B73] via-[#8798F7] to-[#65CFC3] h-2 rounded-full transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1: Academic & Location */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="space-y-1">
              <h2 className="font-display font-extrabold text-2xl text-[#172746]">
                Academic Details & Domicile
              </h2>
              <p className="text-xs sm:text-sm text-[#485c96]">
                Scholarships are customized based on education level and state eligibility
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#263B73] mb-1.5">
                  Current Education Level
                </label>
                <select
                  value={eduLevel}
                  onChange={(e) => setEduLevel(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                >
                  <option value="Undergraduate">Undergraduate (B.E., B.Tech, MBBS, B.Sc, B.Com, B.A.)</option>
                  <option value="Postgraduate">Postgraduate (M.Tech, M.S., MBA, M.Sc, M.A.)</option>
                  <option value="Higher Secondary">Class 11 - 12 (Pre-University / Intermediate)</option>
                  <option value="Secondary">Class 9 - 10 (Secondary Education)</option>
                  <option value="Diploma">Diploma / Polytechnic Courses</option>
                  <option value="PhD">Ph.D. / Research Fellowship</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#263B73] mb-1.5">
                  Course or Degree Program
                </label>
                <input
                  type="text"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="e.g. B.Tech Computer Science & Engineering"
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#263B73] mb-1.5">
                  State of Permanent Domicile
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                >
                  <option value="All India">All India / Central Resident</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Delhi">Delhi NCT</option>
                  <option value="Assam">Assam</option>
                  <option value="North Eastern States">North Eastern States (NER)</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full py-3 rounded-xl bg-[#263B73] hover:bg-[#1a2b54] text-white font-bold text-sm shadow-md flex items-center justify-center space-x-2"
            >
              <span>Continue to Financial & Category</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Financial & Criteria */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="space-y-1">
              <h2 className="font-display font-extrabold text-2xl text-[#172746]">
                Income & Category Criteria
              </h2>
              <p className="text-xs sm:text-sm text-[#485c96]">
                Required to determine fee waivers, means assistance, and welfare reservations
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#263B73] mb-1.5">
                  Annual Family Income (INR)
                </label>
                <select
                  value={income}
                  onChange={(e) => setIncome(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                >
                  <option value="150000">Under ₹1.50 Lakh / annum</option>
                  <option value="250000">₹1.50 Lakh – ₹2.50 Lakh / annum</option>
                  <option value="450000">₹2.50 Lakh – ₹4.50 Lakh / annum (PM-USP ceiling)</option>
                  <option value="800000">₹4.50 Lakh – ₹8.00 Lakh / annum (Pragati ceiling)</option>
                  <option value="1200000">Above ₹8.00 Lakh / annum</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#263B73] mb-1.5">
                  Social Category / Reservation
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                >
                  <option value="General">General Category</option>
                  <option value="OBC">Other Backward Class (OBC - Non Creamy)</option>
                  <option value="SC">Scheduled Caste (SC)</option>
                  <option value="ST">Scheduled Tribe (ST)</option>
                  <option value="EWS">Economically Weaker Section (EWS)</option>
                  <option value="Minority">Religious Minorities</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#263B73] mb-1.5">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                >
                  <option value="Female">Female (Eligible for AICTE Pragati & Single Girl Child)</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => setStep(1)}
                className="w-1/3 py-3 rounded-xl border border-[#A9C8FF] text-[#263B73] font-bold text-sm"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="w-2/3 py-3 rounded-xl bg-[#263B73] hover:bg-[#1a2b54] text-white font-bold text-sm shadow-md flex items-center justify-center space-x-2"
              >
                <span>Continue to Merit</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Merit & Review */}
        {step === 3 && (
          <form onSubmit={handleComplete} className="space-y-6 animate-in fade-in">
            <div className="space-y-1">
              <h2 className="font-display font-extrabold text-2xl text-[#172746]">
                Academic Score & Confirmation
              </h2>
              <p className="text-xs sm:text-sm text-[#485c96]">
                Provide your latest exam percentage to unlock merit-cutoff scholarships
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#263B73] mb-1.5">
                  Latest Exam Percentage or CGPA Converted (%)
                </label>
                <input
                  type="number"
                  min="40"
                  max="100"
                  step="0.1"
                  required
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                  placeholder="e.g. 88.5"
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#263B73] mb-1.5">
                  Current College or School Name
                </label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="e.g. National Institute of Technology, Surathkal"
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#DCEAFF]/50 border border-[#A9C8FF]/50 text-xs text-[#263B73] space-y-1.5">
              <span className="font-bold block">Privacy Disclosure:</span>
              <p>
                Your profile details are stored in your private account and used exclusively for running deterministic eligibility checks. They are never sold or shared with commercial marketers.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-1/3 py-3 rounded-xl border border-[#A9C8FF] text-[#263B73] font-bold text-sm"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="w-2/3 py-3 rounded-xl bg-gradient-to-r from-[#263B73] to-[#8798F7] hover:from-[#1b2b54] hover:to-[#6c7ee6] text-white font-bold text-sm shadow-md flex items-center justify-center space-x-2"
              >
                {isSaving ? <span>Saving Profile...</span> : <span>Complete & Enter Dashboard</span>}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
