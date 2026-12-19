import React, { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';
import { DIAGNOSTIC_PACKAGES } from '../data/catalog';

const COLLECTION_DATES = [
  { id: '20-dec', label: 'Tomorrow', date: '20 Dec' },
  { id: '21-dec', label: 'Mon', date: '21 Dec' },
  { id: '22-dec', label: 'Tue', date: '22 Dec' },
];

const TIME_SLOTS = [
  '06:30 – 07:30 AM',
  '07:30 – 08:30 AM',
  '08:30 – 09:30 AM',
  '09:30 – 10:30 AM',
];

export function DiagnosticBookingPage() {
  const {
    navigate,
    selectedPackageId,
    setSelectedPackageId,
    profile,
    addBooking,
    addRecord,
    showToast,
  } = useApp();

  const pkg = useMemo(
    () => DIAGNOSTIC_PACKAGES.find((p) => p.id === selectedPackageId) ?? DIAGNOSTIC_PACKAGES[0],
    [selectedPackageId]
  );

  const [selectedDate, setSelectedDate] = useState(COLLECTION_DATES[0].id);
  const [selectedSlot, setSelectedSlot] = useState(TIME_SLOTS[0]);
  const [openPanels, setOpenPanels] = useState<Record<string, boolean>>({ lipid: true, glycemic: true, vitamins: true });
  const [patientModalOpen, setPatientModalOpen] = useState(false);
  const [patientName, setPatientName] = useState(profile.name);
  const [patientAge, setPatientAge] = useState(String(profile.age));
  const [patientPhone, setPatientPhone] = useState(profile.phone);
  const [patientAddress, setPatientAddress] = useState(profile.address);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const togglePanel = (panelId: string) => {
    setOpenPanels((prev) => ({ ...prev, [panelId]: !prev[panelId] }));
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !patientPhone.trim()) {
      showToast('Please enter patient name and phone number', 'warning');
      return;
    }
    const dateObj = COLLECTION_DATES.find((d) => d.id === selectedDate) ?? COLLECTION_DATES[0];
    const refId = `LAB-${Math.floor(3100 + Math.random() * 6800)}`;

    addBooking({
      type: 'Diagnostics',
      title: `${pkg.shortName} (#${refId})`,
      date: `${dateObj.date} 2026`,
      slot: selectedSlot,
      amount: pkg.price,
      status: 'Scheduled',
      details: `Patient: ${patientName.trim()} (${patientAge} yrs) · Home Collection`,
    });

    addRecord({
      title: `Lab Booking Invoice #${refId}`,
      category: 'invoices',
      member: 'Self',
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      size: '310 KB',
      provider: 'ArogyaPulse NABL Labs',
      accent: 'secondary',
      notes: `${pkg.name} · Sample scheduled for ${dateObj.date}, ${selectedSlot} · Paid ₹${pkg.price.toLocaleString('en-IN')}`,
    });

    setPatientModalOpen(false);
    setConfirmedRef(refId);
    showToast(`Home collection booked for ${dateObj.date}`, 'secondary');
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
              Test Package Details
            </h1>
          </div>
          <span className="text-xs font-semibold text-secondary whitespace-nowrap">NABL Lab</span>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 flex flex-col gap-5">
        {/* Package Switcher Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {DIAGNOSTIC_PACKAGES.map((item) => {
            const active = item.id === pkg.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedPackageId(item.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary border-primary glow-cyan'
                    : 'bg-surface-container border-outline text-on-surface-variant hover:text-on-surface hover:border-primary/60'
                }`}
              >
                {item.shortName} · ₹{item.price.toLocaleString('en-IN')}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Summary + Accordions */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Package Summary Card */}
            <section className="bg-surface-container border border-outline rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-headline text-xl font-bold text-on-surface leading-snug">
                    {pkg.name}
                  </h2>
                  <p className="text-sm text-on-surface-variant mt-1">
                    Sample Type: <strong className="text-on-surface">{pkg.sampleType}</strong> •{' '}
                    {pkg.reportTime}
                  </p>
                </div>
                <span className="w-11 h-11 rounded-xl bg-secondary-container border border-secondary/40 flex items-center justify-center shrink-0">
                  <Icon name="biotech" size={24} className="text-secondary" />
                </span>
              </div>

              {/* Glowing Amber / Coral Fasting Instruction Strip */}
              <div
                className={`rounded-xl px-4 py-3 flex items-center gap-2.5 border ${
                  pkg.fastingTone === 'error'
                    ? 'bg-error-container/70 border-error text-on-error-container'
                    : 'bg-warning-container/70 border-warning text-on-warning-container'
                }`}
              >
                <Icon
                  name="schedule"
                  size={20}
                  className={pkg.fastingTone === 'error' ? 'text-error shrink-0' : 'text-warning shrink-0'}
                />
                <span className="text-sm font-medium">{pkg.fastingInstruction}</span>
              </div>
            </section>

            {/* Expandable Test Panel Accordions */}
            <section className="flex flex-col gap-3">
              <h3 className="font-title text-base font-semibold text-on-surface">
                Included Test Panels
              </h3>

              {pkg.panels.map((panel) => {
                const isOpen = Boolean(openPanels[panel.id]);
                const iconColor =
                  panel.color === 'secondary'
                    ? 'text-secondary'
                    : panel.color === 'tertiary'
                      ? 'text-tertiary'
                      : 'text-primary';

                return (
                  <div
                    key={panel.id}
                    className="bg-surface-container border border-outline rounded-2xl overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => togglePanel(panel.id)}
                      aria-expanded={isOpen}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-surface-container-high/50 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon name={panel.icon} size={20} className={`${iconColor} shrink-0`} />
                        <span className="font-title text-base font-semibold text-on-surface truncate">
                          {panel.title}
                        </span>
                      </span>
                      <Icon
                        name="expand_more"
                        size={20}
                        className={`text-on-surface-variant shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-2.5 border-t border-outline text-sm text-on-surface-variant leading-relaxed">
                        {panel.tests}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          </div>

          {/* Right Column: Home Sample Collection Slot Picker + Desktop CTA */}
          <aside className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-24">
            <section className="bg-surface-container border border-outline rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
              <h3 className="font-title text-base font-semibold text-on-surface">
                Home Sample Collection
              </h3>

              {/* Date Chips */}
              <div className="grid grid-cols-3 gap-2.5">
                {COLLECTION_DATES.map((d) => {
                  const active = selectedDate === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedDate(d.id)}
                      aria-pressed={active}
                      className={`py-2.5 px-3 rounded-xl text-center transition cursor-pointer border ${
                        active
                          ? 'bg-primary text-on-primary border-primary glow-cyan'
                          : 'bg-surface-container-low border-outline-variant text-on-surface hover:border-primary'
                      }`}
                    >
                      <span className="block text-sm font-semibold">{d.label}</span>
                      <span
                        className={`block text-xs mt-0.5 ${
                          active ? 'text-on-primary/80 font-semibold' : 'text-on-surface-variant'
                        }`}
                      >
                        {d.date}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Morning Time Slots */}
              <div className="flex flex-wrap gap-2">
                {TIME_SLOTS.map((slot) => {
                  const active = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      aria-pressed={active}
                      className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold tabular-nums transition cursor-pointer border ${
                        active
                          ? 'bg-primary text-on-primary border-primary glow-cyan'
                          : 'bg-surface-container-low border-outline-variant text-on-surface hover:border-primary'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-outline flex items-center justify-between">
                <div>
                  <span className="block text-xs font-semibold text-on-surface-variant">
                    Package Total
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline text-2xl font-bold text-primary tabular-nums">
                      ₹{pkg.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-sm text-on-surface-variant line-through tabular-nums">
                      ₹{pkg.mrp.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-secondary">Free Phlebotomist</span>
              </div>

              <button
                type="button"
                onClick={() => setPatientModalOpen(true)}
                className="hidden lg:inline-flex w-full items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong hover:brightness-105 transition cursor-pointer"
              >
                Proceed to Patient Details
              </button>
            </section>
          </aside>
        </div>
      </main>

      {/* Sticky Bottom Bar (Mobile) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container/95 backdrop-blur-md border-t border-outline-variant px-4 py-3.5 flex items-center justify-between gap-4">
        <div>
          <span className="block text-xs font-semibold text-on-surface-variant">Package Total</span>
          <span className="font-headline text-xl font-bold text-primary tabular-nums">
            ₹{pkg.price.toLocaleString('en-IN')}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setPatientModalOpen(true)}
          className="flex-1 max-w-[260px] inline-flex items-center justify-center px-4 py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong cursor-pointer whitespace-nowrap"
        >
          Proceed to Patient Details
        </button>
      </div>

      {/* Patient Details Modal */}
      <Modal
        open={patientModalOpen}
        onClose={() => setPatientModalOpen(false)}
        title="Patient & Collection Details"
        subtitle={`${pkg.shortName} · ${COLLECTION_DATES.find((d) => d.id === selectedDate)?.date}, ${selectedSlot}`}
      >
        <form onSubmit={handleConfirmBooking} className="flex flex-col gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Patient Full Name
            </label>
            <input
              type="text"
              required
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Age (Years)
              </label>
              <input
                type="number"
                min={1}
                max={120}
                required
                value={patientAge}
                onChange={(e) => setPatientAge(e.target.value)}
                className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                required
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Home Collection Address
            </label>
            <textarea
              rows={2}
              required
              value={patientAddress}
              onChange={(e) => setPatientAddress(e.target.value)}
              className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none resize-none"
            />
          </div>
          <button
            type="submit"
            className="mt-1 w-full py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong cursor-pointer"
          >
            Confirm Home Collection · ₹{pkg.price.toLocaleString('en-IN')}
          </button>
        </form>
      </Modal>

      {/* Booking Confirmed Modal */}
      <Modal
        open={Boolean(confirmedRef)}
        onClose={() => setConfirmedRef(null)}
        title="Lab Booking Confirmed"
        subtitle={confirmedRef ? `Reference #${confirmedRef}` : ''}
      >
        <div className="flex flex-col items-center text-center gap-4">
          <span className="w-14 h-14 rounded-full bg-secondary-container border border-secondary flex items-center justify-center glow-green">
            <Icon name="check_circle" size={32} className="text-secondary" />
          </span>
          <p className="text-sm text-on-surface-variant">
            A certified phlebotomist is scheduled for <strong className="text-on-surface">{selectedSlot}</strong>. Digital reports will sync directly to your Health Records Vault within 24 hours.
          </p>
          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={() => {
                setConfirmedRef(null);
                navigate('records');
              }}
              className="px-4 py-2.5 rounded-full bg-surface-container-low border border-primary text-primary text-sm font-semibold cursor-pointer"
            >
              Open Vault
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmedRef(null);
                navigate('profile');
              }}
              className="px-4 py-2.5 rounded-full bg-primary text-on-primary text-sm font-semibold cursor-pointer"
            >
              View Booking
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
