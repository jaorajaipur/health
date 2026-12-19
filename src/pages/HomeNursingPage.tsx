import { useMemo, useState } from 'react';
import { FallbackImage } from '../components/FallbackImage';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';
import { CAREGIVERS } from '../data/catalog';

const CONDITIONS = ['Post-Surgery', 'Elderly Care', 'Bedridden', 'Pediatric'];
const START_DATES = ['20 Dec, 10:00 AM', '21 Dec, 09:00 AM', '22 Dec, 11:00 AM'];
const DURATIONS = [
  { label: '1 Day Trial', days: 1 },
  { label: '5 Days Plan', days: 5 },
  { label: '15 Days Plan', days: 15 },
];

export function HomeNursingPage() {
  const { navigate, profile, addBooking, addRecord, showToast } = useApp();

  const [mode, setMode] = useState<'quick' | 'shift'>('quick');
  const [shiftType, setShiftType] = useState<'12h' | '24h'>('12h');
  const [condition, setCondition] = useState('Post-Surgery');
  const [preferredGender, setPreferredGender] = useState<'Female' | 'Any'>('Female');
  const [selectedDateIdx, setSelectedDateIdx] = useState(0);
  const [durationIdx, setDurationIdx] = useState(1);
  const [selectedCaregiverId, setSelectedCaregiverId] = useState(CAREGIVERS[0].id);
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  const visibleCaregivers = useMemo(() => {
    const filtered = CAREGIVERS.filter(
      (c) => preferredGender === 'Any' || c.gender === preferredGender
    );
    return filtered.length > 0 ? filtered : CAREGIVERS;
  }, [preferredGender]);

  const activeCaregiver = useMemo(
    () =>
      visibleCaregivers.find((c) => c.id === selectedCaregiverId) ?? visibleCaregivers[0],
    [visibleCaregivers, selectedCaregiverId]
  );

  const unitRate =
    mode === 'quick'
      ? activeCaregiver.visitRate
      : shiftType === '12h'
        ? activeCaregiver.shift12Rate
        : activeCaregiver.shift24Rate;

  const rateUnitLabel = mode === 'quick' ? '/visit' : shiftType === '12h' ? '/12h shift' : '/24h shift';
  const durationObj = DURATIONS[durationIdx];
  const estimatedTotal = unitRate * durationObj.days;

  const handleRequestCaregiver = () => {
    const refId = `NUR-${Math.floor(5100 + Math.random() * 4800)}`;
    const today = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const modeLabel = mode === 'quick' ? 'Quick Visit' : `Shift Care (${shiftType})`;

    addBooking({
      type: 'Nursing',
      title: `Nurse ${activeCaregiver.name} — ${modeLabel}`,
      date: START_DATES[selectedDateIdx],
      slot: durationObj.label,
      amount: estimatedTotal,
      status: 'Confirmed',
      details: `${condition} · ${activeCaregiver.role} · #${refId}`,
    });

    addRecord({
      title: `Nursing Care Invoice #${refId}`,
      category: 'invoices',
      member: condition === 'Elderly Care' ? 'Parents' : 'Self',
      date: today,
      size: '340 KB',
      provider: 'ArogyaPulse Home Nursing',
      accent: 'secondary',
      notes: `${activeCaregiver.name} (${modeLabel}) for ${durationObj.label} · Total ₹${estimatedTotal.toLocaleString('en-IN')}`,
    });

    setBookingRef(refId);
    showToast(`Caregiver request #${refId} confirmed`, 'secondary');
  };

  return (
    <div className="flex flex-col pb-32 lg:pb-12">
      {/* Contextual Header */}
      <header className="sticky top-0 z-30 bg-surface/92 backdrop-blur-md border-b border-outline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate('home')}
              aria-label="Back to Home"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container border border-outline text-on-surface hover:border-primary shrink-0 cursor-pointer"
            >
              <Icon name="arrow_back" size={20} />
            </button>
            <h1 className="font-headline text-xl font-bold text-on-surface truncate">
              Home Nursing &amp; Care
            </h1>
          </div>
          <span className="text-xs font-semibold text-secondary whitespace-nowrap">
            {profile.location.split(' ')[0]}
          </span>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 flex flex-col gap-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Toggle + Caregiver Cards */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Top Segmented Toggle: Quick Visits vs Shift Care */}
            <div className="grid grid-cols-2 gap-1.5 bg-surface-container border border-outline rounded-full p-1">
              <button
                type="button"
                onClick={() => setMode('quick')}
                className={`py-2.5 px-3 rounded-full text-sm font-semibold text-center transition cursor-pointer ${
                  mode === 'quick'
                    ? 'bg-primary text-on-primary glow-cyan'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Quick Visits
              </button>
              <button
                type="button"
                onClick={() => setMode('shift')}
                className={`py-2.5 px-3 rounded-full text-sm font-semibold text-center transition cursor-pointer ${
                  mode === 'shift'
                    ? 'bg-primary text-on-primary glow-cyan'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Shift Care (12/24h)
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 flex-wrap -mt-1">
              <p className="text-sm text-on-surface-variant">
                {mode === 'quick'
                  ? 'IV cannulation, wound dressing, injections & vitals check at home.'
                  : 'Dedicated bedside monitoring, post-op recovery & mobility assistance.'}
              </p>
              {mode === 'shift' && (
                <div className="inline-flex rounded-full bg-surface-container border border-outline p-0.5">
                  <button
                    type="button"
                    onClick={() => setShiftType('12h')}
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                      shiftType === '12h' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    12h Shift
                  </button>
                  <button
                    type="button"
                    onClick={() => setShiftType('24h')}
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                      shiftType === '24h' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    24h Live-in
                  </button>
                </div>
              )}
            </div>

            {/* Caregiver Cards */}
            <div className="flex flex-col gap-3">
              {visibleCaregivers.map((cg) => {
                const selected = activeCaregiver.id === cg.id;
                const cgRate =
                  mode === 'quick'
                    ? cg.visitRate
                    : shiftType === '12h'
                      ? cg.shift12Rate
                      : cg.shift24Rate;

                return (
                  <button
                    key={cg.id}
                    type="button"
                    onClick={() => setSelectedCaregiverId(cg.id)}
                    className={`w-full text-left bg-surface-container border rounded-2xl p-4 sm:p-5 flex flex-col gap-3 transition cursor-pointer ${
                      selected
                        ? 'border-primary glow-cyan'
                        : 'border-outline hover:border-primary/60'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-primary/80 shrink-0 bg-surface-container-low">
                        <FallbackImage
                          src={cg.image}
                          alt={`Nurse ${cg.name}`}
                          fallbackIcon="person"
                          className="w-full h-full object-cover object-[50%_18%]"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <h2 className="font-headline text-lg font-bold text-on-surface truncate">
                            {cg.name}
                          </h2>
                          <span className="text-sm font-bold text-primary tabular-nums whitespace-nowrap">
                            ₹{cgRate.toLocaleString('en-IN')}
                            {rateUnitLabel}
                          </span>
                        </div>
                        <p className="text-sm text-on-surface-variant mt-0.5">
                          {cg.role} • {cg.experienceYears} yrs exp
                        </p>
                        <div className="mt-2 flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container border border-secondary text-on-secondary-container text-xs font-semibold">
                            <Icon name="verified_user" size={14} className="text-secondary" />
                            Background Verified
                          </span>
                          <span className="text-xs text-on-surface-variant">
                            {cg.specialties.join(' · ')}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Condition + Schedule + Desktop CTA */}
          <aside className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-24">
            {/* Condition Selector Chips */}
            <section className="flex flex-col gap-2.5">
              <h3 className="font-title text-base font-semibold text-on-surface">
                Patient Condition
              </h3>
              <div className="flex flex-wrap gap-2">
                {CONDITIONS.map((cond) => {
                  const active = condition === cond;
                  return (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => setCondition(cond)}
                      aria-pressed={active}
                      className={`px-3.5 py-2 rounded-full text-sm font-semibold border transition cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary border-primary glow-cyan'
                          : 'bg-surface-container border-outline-variant text-on-surface hover:border-primary'
                      }`}
                    >
                      {cond}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Date & Duration Picker */}
            <section className="bg-surface-container border border-outline rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
              <h3 className="font-title text-base font-semibold text-on-surface">
                Schedule &amp; Preference
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="bg-surface-container-low border border-outline rounded-xl p-3 flex flex-col gap-1 cursor-pointer hover:border-primary/60">
                  <span className="text-xs font-semibold text-on-surface-variant">Start Date</span>
                  <select
                    value={selectedDateIdx}
                    onChange={(e) => setSelectedDateIdx(Number(e.target.value))}
                    className="bg-transparent text-sm font-semibold text-on-surface focus:outline-none cursor-pointer"
                  >
                    {START_DATES.map((dt, idx) => (
                      <option key={dt} value={idx} className="bg-surface-container text-on-surface">
                        {dt}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="bg-surface-container-low border border-outline rounded-xl p-3 flex flex-col gap-1 cursor-pointer hover:border-primary/60">
                  <span className="text-xs font-semibold text-on-surface-variant">Duration</span>
                  <select
                    value={durationIdx}
                    onChange={(e) => setDurationIdx(Number(e.target.value))}
                    className="bg-transparent text-sm font-semibold text-on-surface focus:outline-none cursor-pointer"
                  >
                    {DURATIONS.map((dur, idx) => (
                      <option key={dur.label} value={idx} className="bg-surface-container text-on-surface">
                        {dur.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Preferred Gender Toggle */}
              <div className="flex items-center justify-between pt-3 border-t border-outline gap-3">
                <span className="text-sm text-on-surface">Preferred Caregiver Gender</span>
                <div className="inline-flex rounded-full bg-surface-container-low border border-outline p-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreferredGender('Female')}
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                      preferredGender === 'Female'
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant'
                    }`}
                  >
                    Female
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreferredGender('Any')}
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                      preferredGender === 'Any'
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant'
                    }`}
                  >
                    Any
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-outline flex items-center justify-between">
                <div>
                  <span className="block text-xs font-semibold text-on-surface-variant">
                    {mode === 'quick' ? 'Visit Rate' : `${shiftType} Shift Rate`} · {durationObj.label}
                  </span>
                  <span className="font-headline text-2xl font-bold text-primary tabular-nums">
                    ₹{estimatedTotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <span className="text-xs font-semibold text-secondary">
                  ₹{unitRate.toLocaleString('en-IN')}
                  {rateUnitLabel}
                </span>
              </div>

              <button
                type="button"
                onClick={handleRequestCaregiver}
                className="hidden lg:inline-flex w-full items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong hover:brightness-105 transition cursor-pointer"
              >
                Request Caregiver
              </button>
            </section>
          </aside>
        </div>
      </main>

      {/* Sticky Bottom Bar (Mobile) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container/95 backdrop-blur-md border-t border-outline-variant px-4 py-3.5 flex items-center justify-between gap-4">
        <div>
          <span className="block text-xs font-semibold text-on-surface-variant">
            {mode === 'quick' ? 'Visit Rate' : `${shiftType} Rate`}
          </span>
          <span className="font-headline text-xl font-bold text-primary tabular-nums">
            ₹{unitRate.toLocaleString('en-IN')}
            <span className="text-xs font-normal text-on-surface-variant">{rateUnitLabel}</span>
          </span>
        </div>
        <button
          type="button"
          onClick={handleRequestCaregiver}
          className="flex-1 max-w-[230px] inline-flex items-center justify-center px-5 py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong cursor-pointer whitespace-nowrap"
        >
          Request Caregiver
        </button>
      </div>

      {/* Booking Confirmed Modal */}
      <Modal
        open={Boolean(bookingRef)}
        onClose={() => setBookingRef(null)}
        title="Caregiver Assigned"
        subtitle={bookingRef ? `Reference #${bookingRef}` : ''}
      >
        <div className="flex flex-col items-center text-center gap-4">
          <span className="w-14 h-14 rounded-full bg-secondary-container border border-secondary flex items-center justify-center glow-green">
            <Icon name="check_circle" size={32} className="text-secondary" />
          </span>
          <p className="text-sm text-on-surface-variant">
            <strong className="text-on-surface">Nurse {activeCaregiver.name}</strong> is confirmed for{' '}
            <strong className="text-primary">{START_DATES[selectedDateIdx]}</strong> ({durationObj.label}). Care summary and invoice have been saved to your profile.
          </p>
          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={() => {
                setBookingRef(null);
                navigate('records');
              }}
              className="px-4 py-2.5 rounded-full bg-surface-container-low border border-primary text-primary text-sm font-semibold cursor-pointer"
            >
              View Invoice
            </button>
            <button
              type="button"
              onClick={() => {
                setBookingRef(null);
                navigate('profile');
              }}
              className="px-4 py-2.5 rounded-full bg-primary text-on-primary text-sm font-semibold cursor-pointer"
            >
              Track Booking
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
