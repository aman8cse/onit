import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Headset, MapPin, Send, Sparkles, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBootstrap, useCreateComplaint } from '../../hooks/useOnitQueries';
import { onitApi } from '../../api/services';
import { ONIT_CONTACT } from '../../data/seedData';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  action?: { label: string; onClick: () => void };
}

const QUICK_PROMPTS = [
  'Check PIN 201014',
  'Track ONIT-2026-1042',
  'List all services',
  'Register a complaint',
  'Talk to human support',
];

export function AiChatbot() {
  const { chatOpen, setChatOpen, openQuickBook, pushToast } = useAuth();
  const { data: db } = useBootstrap();
  const createComplaint = useCreateComplaint();

  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-welcome',
      sender: 'bot',
      text: 'Hi! I’m the OniT AI Assistant. Ask me to check PIN code availability, list services, track a Ticket ID, cancel/reschedule, register a complaint, or connect you with human support.',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing, chatOpen]);

  const handleSend = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text) return;
    setInput('');

    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, sender: 'user', text }]);
    setTyping(true);

    await new Promise((r) => setTimeout(r, 420));
    const lower = text.toLowerCase();
    let reply: ChatMessage = {
      id: `b-${Date.now()}`,
      sender: 'bot',
      text: '',
    };

    // 1. Live PIN code check using cached API layer
    const pinMatch = text.match(/\b(\d{6})\b/);
    // 2. Booking ticket lookup
    const ticketMatch = text.toUpperCase().match(/ONIT-\d{4}-\d{4}/);

    if (pinMatch) {
      const pin = pinMatch[1];
      const res = await onitApi.searchByPin(pin);
      if (res.serviceable) {
        const names = res.availableCategories.slice(0, 5).map((c) => c.name).join(', ');
        reply.text = `Great news! PIN ${pin} (${res.area?.locality}, ${res.area?.city}) has ${res.technicianCount} ONIT-verified technicians available across: ${names}${res.availableCategories.length > 5 ? ', & more.' : '.'}`;
        reply.action = {
          label: `Book in ${pin}`,
          onClick: () => {
            setChatOpen(false);
            openQuickBook({ pinCode: pin });
          },
        };
      } else {
        reply.text = `PIN ${pin} isn’t fully mapped yet in this demo. Try 201014 (Indirapuram), 201010 (Vaishali), 201301 (Noida), or 110092 (Delhi).`;
      }
    } else if (ticketMatch) {
      const tid = ticketMatch[0];
      const bk = db?.bookings.find((b) => b.ticketId === tid);
      if (bk) {
        reply.text = `Ticket ${bk.ticketId} (${bk.serviceName}) is currently "${bk.status.replace('_', ' ').toUpperCase()}". Technician: ${bk.technicianName || 'Assigning soon'}. Scheduled: ${bk.preferredDate} · ${bk.preferredTime}.`;
      } else {
        reply.text = `I couldn’t find ${tid}. Try ONIT-2026-1042 or ONIT-2026-1041 to test live ticket lookup.`;
      }
    } else if (lower.includes('complaint') || lower.includes('issue') || lower.includes('problem')) {
      await createComplaint.mutateAsync({
        ticketId: 'GENERAL',
        raisedBy: 'Chatbot User',
        role: 'customer',
        subject: text,
      });
      reply.text = `I’ve logged your complaint with the ONIT Support Desk and notified Super Admin. Our team usually responds within 30 minutes. Need urgent help? Call ${ONIT_CONTACT.phones[0]}.`;
      pushToast('Complaint Logged', 'Visible under Admin & Support.', 'success');
    } else if (lower.includes('cancel') || lower.includes('reschedule')) {
      reply.text = 'To cancel or reschedule a booking, open your Customer Dashboard → Active Orders, or share your Ticket ID here (e.g., ONIT-2026-1042) and our support desk will handle it free of charge up to 2 hours before the slot.';
    } else if (lower.includes('book') || lower.includes('ac') || lower.includes('ro') || lower.includes('plumber') || lower.includes('electrician')) {
      const slug = lower.includes('ro')
        ? 'ro-services'
        : lower.includes('plumber')
        ? 'plumber'
        : lower.includes('electric')
        ? 'electrician'
        : 'ac-services';
      reply.text = 'I can open the dynamic booking form for you right now — pick your time slot, verify OTP, and get an instant Ticket ID!';
      reply.action = {
        label: 'Open Booking Form',
        onClick: () => {
          setChatOpen(false);
          openQuickBook({ serviceSlug: slug });
        },
      };
    } else if (lower.includes('human') || lower.includes('agent') || lower.includes('call') || lower.includes('support')) {
      reply.text = `Connecting you to human support at our Indirapuram desk:\n• Phone: ${ONIT_CONTACT.phones.join(' / ')}\n• Email: ${ONIT_CONTACT.email}\n• Hours: ${ONIT_CONTACT.hours}`;
    } else {
      const faq = db?.chatbotFaqs.find((f) => f.keywords.some((k) => lower.includes(k)));
      reply.text =
        faq?.answer ??
        'I can check live PIN codes (try "Check PIN 201014"), track tickets ("Track ONIT-2026-1042"), list all 9 services, help book/reschedule, log complaints, or connect you to human support.';
    }

    setTyping(false);
    setMessages((prev) => [...prev, reply]);
  };

  return (
    <>
      {/* Floating Launch Button */}
      <AnimatePresence>
        {!chatOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setChatOpen(true)}
            className="fixed bottom-5 right-5 z-40 group inline-flex items-center gap-2.5 rounded-full bg-[#0A0A0A] pl-4 pr-5 py-3 text-white shadow-xl shadow-black/20 border border-zinc-800 hover:bg-teal-700 hover:border-teal-600 transition"
            aria-label="Open ONIT AI Assistant"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal-400" />
            </span>
            <Bot className="w-4 h-4 text-teal-300" />
            <span className="text-sm font-semibold">Ask OniT AI</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] sm:w-[380px] h-[540px] max-h-[82vh] rounded-2xl border border-zinc-200 bg-white shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#0A0A0A] text-white px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold leading-none">OniT AI Assistant</p>
                  <p className="text-[11px] text-teal-400 mt-1 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                    Connected to booking & PIN API
                  </p>
                </div>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
                aria-label="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-zinc-50/70">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line ${
                      m.sender === 'user'
                        ? 'bg-[#0A0A0A] text-white rounded-br-sm'
                        : 'bg-white text-zinc-800 border border-zinc-200 rounded-bl-sm shadow-2xs'
                    }`}
                  >
                    {m.text}
                    {m.action && (
                      <button
                        onClick={m.action.onClick}
                        className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 transition"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        {m.action.label}
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-sm bg-white border border-zinc-200 px-4 py-3 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-500 animate-bounce [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-500 animate-bounce [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-500 animate-bounce" />
                  </div>
                </div>
              )}
            </div>

            {/* Quick Chips */}
            <div className="px-3 py-2 border-t border-zinc-100 bg-white flex gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  onClick={() => handleSend(q)}
                  className="shrink-0 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800 transition"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 border-t border-zinc-200 bg-white flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about PIN, ticket ID, booking..."
                className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:bg-white focus:border-teal-500 focus:outline-none"
              />
              <button
                type="submit"
                className="p-2.5 rounded-xl bg-teal-600 text-white hover:bg-teal-700 transition"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <div className="bg-zinc-50 border-t border-zinc-100 px-3 py-1.5 flex items-center justify-between text-[10px] text-zinc-500">
              <span className="inline-flex items-center gap-1">
                <Headset className="w-3 h-3 text-teal-600" /> Human Desk: {ONIT_CONTACT.phones[0]}
              </span>
              <span className="font-mono">Demo AI Engine</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
