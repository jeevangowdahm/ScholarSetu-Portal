import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  X,
  Send,
  ExternalLink,
  ShieldCheck,
  Bot,
  User as UserIcon,
  HelpCircle,
  Maximize2,
  Minimize2,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  History,
  Plus,
  Clock,
  MessageSquare,
} from 'lucide-react';
import api from '../../services/api';
import { SaarthiMessage } from '../../types';
import { useTranslation, SupportedLanguage } from '../../i18n/translations';

const LANG_MAP: Record<string, string> = {
  en: 'en-IN',
  kn: 'kn-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  ml: 'ml-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  gu: 'gu-IN',
};

export const SaarthiFloatingDrawer: React.FC = () => {
  const { t, currentLang } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [sessionId, setSessionId] = useState<string>(() => {
    return localStorage.getItem('saarthi_session_id') || `session_${Date.now()}`;
  });
  const [showHistory, setShowHistory] = useState(false);
  const [historyList, setHistoryList] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const welcomeMessage: SaarthiMessage = {
    sender: 'saarthi',
    content: t('saarthiGreeting'),
    citations: []
  };

  const [messages, setMessages] = useState<SaarthiMessage[]>([welcomeMessage]);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = LANG_MAP[currentLang] || 'en-IN';

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((r: any) => r[0].transcript)
          .join('');
        setInputMessage(transcript);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [currentLang]);

  // Update initial greeting if user switches language before chatting
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length <= 1 && prev[0]?.sender === 'saarthi') {
        return [{ sender: 'saarthi', content: t('saarthiGreeting'), citations: [] }];
      }
      return prev;
    });
  }, [currentLang]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error('Speech recognition error:', err);
      }
    }
  };

  const handleSpeak = (text: string, idx: number) => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }

    if (speakingIdx === idx) {
      window.speechSynthesis.cancel();
      setSpeakingIdx(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const inVoice = voices.find((v) => v.lang === 'en-IN' || v.lang.includes('IN') || v.name.includes('India'));
    if (inVoice) {
      utterance.voice = inVoice;
    }

    utterance.onend = () => setSpeakingIdx(null);
    utterance.onerror = () => setSpeakingIdx(null);

    setSpeakingIdx(idx);
    window.speechSynthesis.speak(utterance);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const res: any = await api.get('/api/v1/saarthi/conversations');
      const list = Array.isArray(res) ? res : (res?.conversations || res?.data || []);
      setHistoryList(list);
    } catch {
      // Ignored if user not logged in
    } finally {
      setLoadingHistory(false);
    }
  };

  const loadSession = async (sessId: string) => {
    setLoadingHistory(true);
    try {
      const res: any = await api.get(`/api/v1/saarthi/conversations/${sessId}/messages`);
      const msgs = Array.isArray(res) ? res : (res?.messages || res?.data || []);
      if (msgs.length > 0) {
        setMessages(
          msgs.map((m: any) => ({
            sender: (m.sender || m.role) === 'user' ? 'user' : 'saarthi',
            content: m.content,
            citations: m.citations || [],
          }))
        );
        setSessionId(sessId);
        localStorage.setItem('saarthi_session_id', sessId);
        setShowHistory(false);
      }
    } catch {
      // Fallback
    } finally {
      setLoadingHistory(false);
    }
  };

  const startNewChat = () => {
    const newId = `session_${Date.now()}`;
    setSessionId(newId);
    localStorage.setItem('saarthi_session_id', newId);
    setMessages([welcomeMessage]);
    setShowHistory(false);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text || text.trim() === '' || isLoading) return;

    const userMsg: SaarthiMessage = { sender: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    setIsLoading(true);

    try {
      const response = await api.post<{
        success: boolean;
        reply: string;
        citations: Array<{ scheme_code: string; source_url: string; clause: string }>;
      }>('/api/v1/saarthi/chat', { message: text, session_id: sessionId, language: currentLang });

      if (response && response.reply) {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'saarthi',
            content: response.reply,
            citations: response.citations || []
          }
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'saarthi',
          content:
            'I encountered a temporary connection error. Please verify that the backend server is reachable, or try rephrasing your scholarship query.',
          citations: []
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessageRef = useRef(handleSendMessage);
  sendMessageRef.current = handleSendMessage;

  useEffect(() => {
    const handleOpenWithQuery = (e: Event) => {
      const customEvent = e as CustomEvent<{ query?: string }>;
      setIsOpen(true);
      setShowHistory(false);
      const query = customEvent.detail?.query?.trim();
      if (query) {
        sendMessageRef.current(query);
      }
    };

    window.addEventListener('open-saarthi-with-query', handleOpenWithQuery);
    return () => window.removeEventListener('open-saarthi-with-query', handleOpenWithQuery);
  }, []);

  const samplePrompts = [
    'What is the income ceiling for PM-USP?',
    'Show scholarships for girl students in engineering',
    'What documents are needed for SC Post-Matric?',
    'Are there any scholarships for study abroad?'
  ];

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 px-5 py-3.5 rounded-full bg-gradient-to-r from-[#263B73] via-[#8798F7] to-[#65CFC3] text-white shadow-xl shadow-[#8798F7]/30 hover:scale-105 active:scale-95 transition-all group border border-white/60"
          aria-label="Open Saarthi AI Assistant"
        >
          <div className="relative">
            <Sparkles className="w-5 h-5 animate-pulse text-white" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#65CFC3] ring-2 ring-white"></span>
          </div>
          <span className="font-display font-bold text-sm tracking-wide">Ask Saarthi AI</span>
        </button>
      )}

      {/* Floating Chat Drawer */}
      {isOpen && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex flex-col rounded-3xl glass-panel shadow-2xl border border-white/80 overflow-hidden transition-all duration-300 animate-in slide-in-from-bottom-6 ${
            isExpanded
              ? 'w-[90vw] md:w-[680px] h-[85vh]'
              : 'w-[92vw] sm:w-[420px] h-[600px] max-h-[85vh]'
          }`}
        >
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-[#263B73] to-[#3a5294] text-white flex items-center justify-between shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden ring-2 ring-[#65CFC3]/60 shadow-md shrink-0">
                <img
                  src="/images/generated/saarthi_ai_avatar.jpg"
                  alt="Saarthi AI Mentor"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <h3 className="font-display font-bold text-base leading-tight">Saarthi AI</h3>
                  <span className="text-[10px] bg-[#65CFC3]/30 text-[#8bf4e8] px-2 py-0.5 rounded-full font-semibold">
                    Grounded RAG
                  </span>
                </div>
                <p className="text-[11px] text-[#A9C8FF] leading-tight">
                  Verified Government Citations • Zero Guesswork
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <button
                onClick={startNewChat}
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title="New Conversation"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  if (!showHistory) fetchHistory();
                  setShowHistory(!showHistory);
                }}
                className={`p-1.5 rounded-lg transition-colors ${
                  showHistory ? 'bg-white/20 text-white' : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
                title="Conversation History"
              >
                <History className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Chat History Drawer Overlay */}
          {showHistory && (
            <div className="p-4 bg-white border-b border-slate-200 animate-in slide-in-from-top-2 max-h-56 overflow-y-auto">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-navy flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-aurora-purple" />
                  <span>Recent Conversations</span>
                </span>
                <button
                  onClick={startNewChat}
                  className="text-[11px] font-bold text-aurora-purple hover:underline"
                >
                  + Start New Chat
                </button>
              </div>

              {loadingHistory ? (
                <div className="py-4 text-center text-xs text-slate-400">Loading history...</div>
              ) : historyList.length === 0 ? (
                <div className="py-4 text-center text-xs text-slate-400">No previous conversations saved yet.</div>
              ) : (
                <div className="space-y-1.5">
                  {historyList.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => loadSession(item.session_id)}
                      className={`w-full text-left p-2 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                        sessionId === item.session_id
                          ? 'bg-aurora-purple/15 text-aurora-purple border border-aurora-purple/30'
                          : 'hover:bg-slate-100 text-navy'
                      }`}
                    >
                      <span className="truncate max-w-[200px]">{item.title || 'Scholarship Consultation'}</span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        {item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F4F8FF]/50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex items-start space-x-2.5 ${
                  msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold overflow-hidden shadow-xs ${
                    msg.sender === 'user'
                      ? 'bg-[#263B73] text-white'
                      : 'ring-1 ring-[#8798F7]/50'
                  }`}
                >
                  {msg.sender === 'user' ? (
                    <UserIcon className="w-4 h-4" />
                  ) : (
                    <img
                      src="/images/generated/saarthi_ai_avatar.jpg"
                      alt="Saarthi AI"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#263B73] text-white rounded-tr-none shadow-sm'
                      : 'bg-white/80 text-[#172746] rounded-tl-none border border-[#A9C8FF]/40 shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="whitespace-pre-line flex-1">{msg.content}</p>
                    {msg.sender === 'saarthi' && (
                      <button
                        type="button"
                        onClick={() => handleSpeak(msg.content, idx)}
                        className={`p-1 rounded-md text-slate-400 hover:text-[#263B73] transition shrink-0 ${
                          speakingIdx === idx ? 'text-emerald-600 animate-pulse' : ''
                        }`}
                        title={speakingIdx === idx ? 'Stop speaking' : 'Listen to response'}
                      >
                        {speakingIdx === idx ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                    )}
                  </div>

                  {/* Grounded Citation Cards */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-[#A9C8FF]/30 space-y-1.5">
                      <span className="text-[11px] font-bold text-[#485c96] uppercase tracking-wider flex items-center space-x-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#65CFC3]" />
                        <span>Verified Citations</span>
                      </span>
                      {msg.citations.map((c, cIdx) => (
                        <div
                          key={cIdx}
                          className="text-xs bg-[#DCEAFF]/60 rounded-xl p-2 border border-[#A9C8FF]/40 flex items-center justify-between"
                        >
                          <div className="truncate mr-2">
                            <span className="font-bold text-[#263B73] block truncate">
                              {c.scheme_code}
                            </span>
                            <span className="text-[10px] text-[#485c96] block truncate">
                              {c.clause}
                            </span>
                          </div>
                          {c.source_url && (
                            <a
                              href={c.source_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#263B73] hover:text-[#8798F7] p-1"
                              title="Open Primary Source"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center space-x-2 text-xs text-[#485c96] bg-white/70 rounded-full px-3 py-1.5 w-fit border border-[#A9C8FF]/40 animate-pulse">
                <Bot className="w-3.5 h-3.5 text-[#8798F7]" />
                <span>Saarthi is cross-referencing official gazette circulars...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Quick Prompt Chips */}
          <div className="px-3 py-2 bg-white/60 border-t border-[#A9C8FF]/30 flex items-center space-x-2 overflow-x-auto no-scrollbar">
            {samplePrompts.map((prompt, pIdx) => (
              <button
                key={pIdx}
                onClick={() => handleSendMessage(prompt)}
                className="shrink-0 text-xs px-2.5 py-1 rounded-full bg-[#DCEAFF]/60 hover:bg-[#A9C8FF]/50 text-[#263B73] font-medium border border-[#A9C8FF]/40 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white/80 border-t border-[#A9C8FF]/30 flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={isListening ? "Listening... Speak now..." : t('placeholderQuery')}
              className={`flex-1 px-4 py-2.5 rounded-full text-sm bg-white border transition-all ${
                isListening
                  ? 'border-rose-400 ring-2 ring-rose-200 bg-rose-50/30'
                  : 'border-[#A9C8FF]/60 focus:outline-none focus:border-[#65CFC3] focus:ring-2 focus:ring-[#65CFC3]/20'
              }`}
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={toggleListening}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0 ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse shadow-md shadow-rose-500/30 ring-2 ring-rose-400'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
              title={isListening ? 'Listening... click to stop' : 'Voice Input (Click to speak)'}
            >
              {isListening ? <MicOff className="w-4 h-4 text-white" /> : <Mic className="w-4 h-4" />}
            </button>
            <button
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              className="w-10 h-10 rounded-full bg-[#263B73] hover:bg-[#1a2b54] disabled:opacity-50 text-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95 shadow-md shadow-[#263B73]/20 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
