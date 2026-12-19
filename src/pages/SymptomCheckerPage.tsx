import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { apiUrl } from '../config/api';
import { useApp } from '../context/AppContext';
import { INITIAL_TRIAGE_RESULT } from '../data/catalog';
import type { TriageMessage, TriageResult } from '../types/app';

const SYMPTOM_OPTIONS = [
  'Fever',
  'Cough',
  'Joint Pain',
  'Post-Op Swelling',
  'Dizziness',
  'Headache',
  'Sore Throat',
  'Fatigue',
];

const DURATION_OPTIONS = ['< 24 hrs', '2–3 Days', '4+ Days'];

export function SymptomCheckerPage() {
  const { navigate, addBooking, addToCart, showToast } = useApp();

  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(['Fever', 'Cough']);
  const [duration, setDuration] = useState<string>('2–3 Days');
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTriage, setActiveTriage] = useState<TriageResult>(INITIAL_TRIAGE_RESULT);
  const [history, setHistory] = useState<TriageMessage[]>([]);
  const [consultOpen, setConsultOpen] = useState(false);

  const toggleSymptom = (sym: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((item) => item !== sym) : [...prev, sym]
    );
  };

  const runTriage = async (customMessage?: string) => {
    const trimmed = customMessage?.trim() ?? '';
    if (selectedSymptoms.length === 0 && !trimmed) {
      setError('Please select at least one symptom or describe how you feel.');
      return;
    }

    setLoading(true);
    setError(null);

    const userPrompt =
      trimmed || `I have ${selectedSymptoms.join(', ')} lasting ${duration}. Please triage.`;

    try {
      const response = await fetch(apiUrl('/api/triage'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms: selectedSymptoms,
          duration,
          message: trimmed,
          history: history.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const payload = (await response.json()) as { triage?: TriageResult; error?: string };

      if (!response.ok || !payload.triage) {
        setError(payload.error || 'Unable to complete AI symptom triage right now.');
        return;
      }

      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const triage = payload.triage;
      setActiveTriage(triage);
      setHistory((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', text: userPrompt, timestamp: now },
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: `${triage.headline} — ${triage.summary}`,
          triage,
          timestamp: now,
        },
      ]);
      setInputText('');
    } catch {
      setError('Network error while contacting clinical AI triage. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitChat = (e: React.FormEvent) => {
    e.preventDefault();
    void runTriage(inputText);
  };

  const handleBookVideoConsult = () => {
    const consultId = `VC-${Math.floor(2000 + Math.random() * 7900)}`;
    addBooking({
      type: 'Video Consult',
      title: `General Physician Video Consult (#${consultId})`,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      slot: 'Next available · ~15 mins',
      amount: 299,
      status: 'Scheduled',
      details: `Triage summary attached: ${activeTriage.headline}`,
    });
    setConsultOpen(false);
    showToast('Video consultation scheduled for next slot', 'secondary');
  };

  const urgencyStyles =
    activeTriage.urgency === 'high'
      ? {
          cardBorder: 'border-error glow-error',
          badge: 'bg-error-container border-error text-on-error-container',
          icon: 'emergency',
          iconClass: 'text-error',
          tierLabel: 'High Urgency',
        }
      : activeTriage.urgency === 'low'
        ? {
            cardBorder: 'border-secondary glow-green',
            badge: 'bg-secondary-container border-secondary text-on-secondary-container',
            icon: 'check_circle',
            iconClass: 'text-secondary',
            tierLabel: 'Low Urgency',
          }
        : {
            cardBorder: 'border-warning glow-warning',
            badge: 'bg-warning-container border-warning text-on-warning-container',
            icon: 'stethoscope',
            iconClass: 'text-warning',
            tierLabel: 'Moderate Urgency',
          };

  return (
    <div className="flex flex-col min-h-screen pb-28 lg:pb-12">
      {/* Contextual Header */}
      <header className="sticky top-0 z-30 bg-surface/92 backdrop-blur-md border-b border-outline">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate('home')}
              aria-label="Back to Home"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container border border-outline text-on-surface hover:border-tertiary shrink-0 cursor-pointer"
            >
              <Icon name="arrow_back" size={20} />
            </button>
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shrink-0 glow-violet">
                <Icon name="auto_awesome" size={18} />
              </span>
              <h1 className="font-headline text-xl font-bold text-on-surface truncate">
                AI Symptom Triage
              </h1>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full bg-tertiary-container border border-tertiary text-xs font-semibold text-on-tertiary-container whitespace-nowrap shrink-0">
            Clinical AI
          </span>
        </div>

        {/* Emergency Disclaimer Strip */}
        <div className="bg-error-container/65 border-t border-error/50 px-4 py-2">
          <div className="max-w-5xl mx-auto flex items-center gap-2">
            <Icon name="emergency" size={16} className="text-error shrink-0" />
            <p className="text-xs font-semibold text-on-error-container">
              Not a medical diagnosis. In an emergency, call 108 / 112.
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 flex flex-col gap-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Symptom Selector Prompt Card */}
          <section className="lg:col-span-5 bg-surface-container border border-tertiary/60 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 glow-violet">
            <p className="text-sm text-on-surface leading-relaxed">
              Select the primary symptoms you are experiencing and how long they have lasted:
            </p>

            {/* Quick-Tap Glowing Outline Symptom Chips */}
            <div className="flex flex-wrap gap-2">
              {SYMPTOM_OPTIONS.map((sym) => {
                const selected = selectedSymptoms.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => toggleSymptom(sym)}
                    aria-pressed={selected}
                    className={`px-3.5 py-2 rounded-full text-sm font-semibold border transition cursor-pointer ${
                      selected
                        ? 'bg-tertiary text-on-tertiary border-tertiary glow-violet'
                        : 'bg-surface-container-low border-outline-variant text-on-surface hover:border-tertiary'
                    }`}
                  >
                    {sym}
                  </button>
                );
              })}
            </div>

            {/* Duration Chips */}
            <div className="pt-3 border-t border-outline flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-on-surface-variant">Duration:</span>
              {DURATION_OPTIONS.map((dur) => {
                const selected = duration === dur;
                return (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setDuration(dur)}
                    aria-pressed={selected}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      selected
                        ? 'bg-tertiary text-on-tertiary border-tertiary'
                        : 'bg-surface-container-low border-outline-variant text-on-surface hover:border-tertiary'
                    }`}
                  >
                    {dur}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => void runTriage()}
              className="w-full py-2.5 px-4 rounded-full bg-tertiary text-on-tertiary text-sm font-semibold flex items-center justify-center gap-2 hover:brightness-110 disabled:opacity-60 transition cursor-pointer glow-violet"
            >
              <Icon name={loading ? 'hourglass_top' : 'auto_awesome'} size={18} />
              <span>{loading ? 'Evaluating symptoms...' : 'Evaluate with Clinical AI'}</span>
            </button>
          </section>

          {/* Right: Structured Triage Result Card */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {error && (
              <div
                role="alert"
                className="bg-error-container/80 border border-error rounded-xl px-4 py-3 flex items-start gap-2.5 text-sm text-on-error-container"
              >
                <Icon name="error" size={18} className="text-error shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <article
              className={`bg-surface-container border rounded-2xl p-4 sm:p-5 flex flex-col gap-4 ${urgencyStyles.cardBorder}`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${urgencyStyles.badge}`}
                >
                  <Icon name={urgencyStyles.icon} size={15} className={urgencyStyles.iconClass} />
                  {activeTriage.urgencyLabel}
                </span>
                <span className="text-xs font-semibold text-on-surface-variant">
                  {urgencyStyles.tierLabel}
                </span>
              </div>

              <div>
                <h2 className="font-headline text-lg sm:text-xl font-bold text-on-surface leading-snug">
                  {activeTriage.headline}
                </h2>
                <p className="text-sm text-on-surface-variant mt-1.5 leading-relaxed">
                  {activeTriage.summary}
                </p>
              </div>

              {/* Clinical Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {activeTriage.selfCareTips.length > 0 && (
                  <div className="rounded-xl bg-surface-container-low border border-outline p-3.5">
                    <h3 className="text-xs font-semibold text-primary mb-2">Safe Home Care</h3>
                    <ul className="space-y-1.5 text-xs text-on-surface-variant list-disc pl-4">
                      {activeTriage.selfCareTips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTriage.redFlags.length > 0 && (
                  <div className="rounded-xl bg-surface-container-low border border-error/40 p-3.5">
                    <h3 className="text-xs font-semibold text-error mb-2">Watch For Red Flags</h3>
                    <ul className="space-y-1.5 text-xs text-on-surface-variant list-disc pl-4">
                      {activeTriage.redFlags.map((flag, i) => (
                        <li key={i}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {activeTriage.recommendedTestOrOtc && (
                <div className="text-xs text-on-surface-variant bg-surface-container-low border border-outline rounded-xl px-3.5 py-2.5">
                  <span className="font-semibold text-on-surface">Suggested next check: </span>
                  {activeTriage.recommendedTestOrOtc}
                </div>
              )}

              {/* One-Tap CTAs */}
              <footer className="pt-3 border-t border-outline grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setConsultOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan hover:brightness-105 transition cursor-pointer"
                >
                  Book Video Consult
                </button>
                <button
                  type="button"
                  onClick={() => {
                    addToCart('electral-ors');
                    navigate('pharmacy');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-surface-container-low border border-primary text-primary text-sm font-semibold hover:bg-primary-container transition cursor-pointer"
                >
                  Order OTC
                </button>
              </footer>
            </article>

            {/* Follow-Up Conversation Log */}
            {history.length > 0 && (
              <section className="flex flex-col gap-2.5">
                <h3 className="text-xs font-semibold text-on-surface-variant">
                  Recent Triage Exchanges
                </h3>
                {history.slice(-4).map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl px-4 py-3 text-sm border ${
                      msg.role === 'user'
                        ? 'bg-tertiary-container/40 border-tertiary/50 text-on-surface ml-6'
                        : 'bg-surface-container border-outline text-on-surface-variant mr-6'
                    }`}
                  >
                    <p>{msg.text}</p>
                    <span className="block text-[11px] opacity-70 mt-1 tabular-nums">
                      {msg.role === 'user' ? 'You' : 'Clinical AI'} · {msg.timestamp}
                    </span>
                  </div>
                ))}
              </section>
            )}

            {/* Desktop Inline Chat Input Dock */}
            <form
              onSubmit={handleSubmitChat}
              className="hidden lg:flex items-center gap-2.5 bg-surface-container border border-outline-variant rounded-full p-2 pl-4"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Describe additional symptoms..."
                aria-label="Describe additional symptoms"
                className="flex-1 bg-transparent border-0 p-0 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-0"
              />
              <button
                type="submit"
                disabled={loading}
                aria-label="Send message"
                className="w-10 h-10 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shrink-0 hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                <Icon name="send" size={20} />
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* Mobile Fixed Chat Input Dock */}
      <form
        onSubmit={handleSubmitChat}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container/95 backdrop-blur-md border-t border-outline-variant px-4 py-3 flex items-center gap-2.5"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Describe additional symptoms..."
          aria-label="Describe additional symptoms"
          className="flex-1 bg-surface-container-low border border-tertiary/50 rounded-full px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-tertiary"
        />
        <button
          type="submit"
          disabled={loading}
          aria-label="Send message"
          className="w-11 h-11 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shrink-0 disabled:opacity-60 cursor-pointer"
        >
          <Icon name="send" size={20} />
        </button>
      </form>

      {/* Video Consult Booking Modal */}
      <Modal
        open={consultOpen}
        onClose={() => setConsultOpen(false)}
        title="Book Instant Video Consult"
        subtitle="Connect with an MBBS / MD physician in ~15 minutes"
      >
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-surface-container-low border border-outline p-4">
            <p className="text-xs font-semibold text-primary">Attached Triage Summary</p>
            <p className="text-sm font-semibold text-on-surface mt-1">{activeTriage.headline}</p>
            <p className="text-xs text-on-surface-variant mt-1">{activeTriage.urgencyLabel}</p>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-on-surface-variant">Consultation Fee</span>
            <span className="font-headline text-lg font-bold text-primary tabular-nums">₹299</span>
          </div>
          <button
            type="button"
            onClick={handleBookVideoConsult}
            className="w-full py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong cursor-pointer"
          >
            Confirm Video Consult · ₹299
          </button>
        </div>
      </Modal>
    </div>
  );
}
