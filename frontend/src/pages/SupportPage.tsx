import React, { useState } from 'react';
import {
  HelpCircle,
  Phone,
  Mail,
  MessageSquare,
  ChevronDown,
  Sparkles,
  Send,
  CheckCircle2,
  AlertCircle,
  Building,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import api from '../services/api';

const FAQS = [
  {
    question: 'How do I ensure my bank account is DBT (Direct Benefit Transfer) active?',
    answer: 'Your savings bank account must be Aadhaar-seeded via the NPCI (National Payments Corporation of India) mapper. Visit your home bank branch and request an "Aadhaar Seeding / NPCI Mapping Consent Form". Alternatively, check status on the official UIDAI portal under "Check Aadhaar & Bank Account Linking Status".'
  },
  {
    question: 'What is the validity period of an Income Certificate for central scholarships?',
    answer: 'As per Ministry of Social Justice and DoPT guidelines, an Income Certificate issued by a competent revenue authority (Tahsildar / Sub-Divisional Magistrate) is valid for the financial year in which it was issued, unless specifically noted otherwise by the issuing state authority.'
  },
  {
    question: 'Can I apply for multiple scholarships simultaneously?',
    answer: 'Students may apply for multiple schemes; however, under Central Government regulations (such as NSP guidelines), a student cannot draw financial maintenance allowances from more than one government scholarship during the same academic year unless one is a fee-waiver scheme and another is a merit award.'
  },
  {
    question: 'What should I do if my name on Aadhaar differs from my 10th marksheet?',
    answer: 'The National Scholarship Portal performs exact demographic matching. It is strongly advised to update your Aadhaar card at an authorized Aadhaar Seva Kendra prior to final submission to match your official educational board certificate.'
  },
  {
    question: 'How does ScholarSetu AI verify government scholarship circulars?',
    answer: 'ScholarSetu AI uses a dual verification pipeline: every scheme is grounded in primary gazette notifications or official ministry guidelines, cross-referenced with active circular URLs and verified clause locators.'
  }
];

const HELPLINES = [
  {
    title: 'National Scholarship Portal (NSP) Helpdesk',
    phone: '0120 - 6619540',
    email: 'helpdesk@nsp.gov.in',
    timings: '24x7 (Excluding National Holidays)',
    portal: 'https://scholarships.gov.in',
  },
  {
    title: 'UGC National Fellowship & Scholarship Cell',
    phone: '1800 - 180 - 5522',
    email: 'ugc.scholarships@nic.in',
    timings: '10:00 AM - 5:30 PM (Mon-Fri)',
    portal: 'https://ugc.gov.in',
  },
  {
    title: 'AICTE Pragati / Saksham Helpline',
    phone: '011 - 29581000',
    email: 'pragati-saksham@aicte-india.org',
    timings: '9:30 AM - 5:30 PM (Mon-Fri)',
    portal: 'https://www.aicte-india.org',
  },
  {
    title: 'National Fellowship for OBC / SC / ST Students',
    phone: '011 - 24695400',
    email: 'fellowship-support@socialjustice.gov.in',
    timings: '10:00 AM - 5:00 PM (Mon-Fri)',
    portal: 'https://socialjustice.gov.in',
  },
];

export const SupportPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Contact form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setErrorMsg(null);

    try {
      await api.post('/api/v1/misc/contact', {
        name,
        email,
        subject,
        message,
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit grievance/support request.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24 pt-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-aurora-purple/10 border border-aurora-purple/20 text-aurora-purple text-xs font-bold mb-3">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Student Support & Official Directory</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-navy font-display tracking-tight mb-2">
            Helpdesk & Support Center
          </h1>
          <p className="text-sm text-slate-600">
            Access verified nodal helplines, answers to common scholarship hurdles, or consult Saarthi AI.
          </p>
        </div>

        {/* Official Government Helplines Grid */}
        <div className="mb-14">
          <h2 className="text-lg font-bold text-navy font-display mb-4 flex items-center gap-2">
            <Phone className="w-4 h-4 text-aurora-purple" />
            <span>Official Government Nodal Helplines</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {HELPLINES.map((h, i) => (
              <div
                key={i}
                className="bg-white/80 backdrop-blur-md rounded-2xl p-5 shadow-glass border border-white/70 hover:border-aurora-purple/30 transition flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-sm font-bold text-navy font-display mb-3">
                    {h.title}
                  </h3>
                  
                  <div className="space-y-2 text-xs text-slate-600 mb-4">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-aurora-purple" />
                      <a href={`tel:${h.phone.replace(/[^0-9]/g, '')}`} className="font-bold text-slate-800 hover:text-aurora-purple">
                        {h.phone}
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <a href={`mailto:${h.email}`} className="hover:text-aurora-purple">
                        {h.email}
                      </a>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Timings: {h.timings}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <a
                    href={h.portal}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-aurora-purple hover:underline inline-flex items-center gap-1"
                  >
                    <span>Visit Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* FAQs Accordion (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-lg font-bold text-navy font-display mb-4 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-aurora-purple" />
              <span>Frequently Asked Questions</span>
            </h2>

            {FAQS.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="bg-white/80 backdrop-blur-md rounded-2xl shadow-glass border border-white/70 overflow-hidden transition"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full p-4 text-left flex items-center justify-between gap-3 text-xs font-bold text-navy hover:text-aurora-purple transition"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-aurora-purple' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-50 bg-slate-50/30">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Saarthi Prompt Card */}
            <div className="mt-6 p-5 rounded-2xl bg-gradient-to-br from-aurora-purple/10 to-aurora-cyan/10 border border-aurora-purple/20 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-xs font-bold text-navy flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-4 h-4 text-aurora-purple" />
                  <span>Have a specific case question?</span>
                </h4>
                <p className="text-[11px] text-slate-600">
                  Ask Saarthi AI for citations from specific government circulars and gazettes.
                </p>
              </div>
              <button
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('open-saarthi-with-query', {
                    detail: { query: 'How do I resolve a rejected application due to income certificate discrepancy?' }
                  }));
                }}
                className="px-4 py-2 bg-white text-navy font-bold text-xs rounded-xl border border-slate-200 hover:border-aurora-purple transition shadow-xs shrink-0"
              >
                Ask Saarthi
              </button>
            </div>
          </div>

          {/* Contact / Grievance Form (5 cols) */}
          <div className="lg:col-span-5">
            <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-glass border border-white/70 sticky top-24">
              <h2 className="text-base font-bold text-navy mb-1 flex items-center gap-2">
                <Send className="w-4 h-4 text-aurora-purple" />
                <span>Submit Grievance or Inquiry</span>
              </h2>
              <p className="text-xs text-slate-500 mb-5">
                Our support team responds within 24 working hours.
              </p>

              {submitted ? (
                <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-200 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h3 className="text-sm font-bold text-emerald-900">Message Received</h3>
                  <p className="text-xs text-emerald-700">
                    Thank you. Your inquiry has been logged. Our advisory desk will get in touch shortly.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-3 px-3.5 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg"
                  >
                    Submit Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitContact} className="space-y-4">
                  {errorMsg && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Priya Sharma"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. priya@example.com"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Subject / Scheme *
                    </label>
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Disbursal issue with Post-Matric SC scholarship"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Details / Message *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Describe your inquiry or grievance in detail..."
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full py-3 bg-aurora-purple hover:bg-aurora-purple/90 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
                  >
                    {sending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportPage;
