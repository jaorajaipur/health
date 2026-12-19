import { useMemo, useState } from 'react';
import { FallbackImage } from '../components/FallbackImage';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';
import { EQUIPMENT_CATALOG } from '../data/catalog';

type RentalPlan = 'week' | 'month' | 'quarter';

export function MedicalEquipmentPage() {
  const {
    navigate,
    selectedEquipmentId,
    setSelectedEquipmentId,
    addBooking,
    addRecord,
    showToast,
  } = useApp();

  const [mode, setMode] = useState<'rent' | 'buy'>('rent');
  const [plan, setPlan] = useState<RentalPlan>('month');
  const [bookedRef, setBookedRef] = useState<string | null>(null);

  const equipment = useMemo(
    () => EQUIPMENT_CATALOG.find((e) => e.id === selectedEquipmentId) ?? EQUIPMENT_CATALOG[0],
    [selectedEquipmentId]
  );

  const rentalFee =
    plan === 'week'
      ? equipment.rentWeekly
      : plan === 'month'
        ? equipment.rentMonthly
        : equipment.rentQuarterly;

  const planLabel = plan === 'week' ? '1 Week' : plan === 'month' ? '1 Month' : '3 Months';
  const totalDueNow = mode === 'rent' ? rentalFee + equipment.deposit : equipment.buyPrice;

  const handleBookEquipment = () => {
    const refId = `EQ-${Math.floor(8100 + Math.random() * 1800)}`;
    const today = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    addBooking({
      type: 'Equipment',
      title: `${equipment.name} (${mode === 'rent' ? `Rent · ${planLabel}` : 'Purchase'})`,
      date: today,
      slot: 'Installation within 24 hrs',
      amount: totalDueNow,
      status: mode === 'rent' ? 'Active Rental' : 'Confirmed',
      details:
        mode === 'rent'
          ? `Rental ₹${rentalFee.toLocaleString('en-IN')} + Refundable deposit ₹${equipment.deposit.toLocaleString('en-IN')}`
          : `Outright purchase with 1-year warranty · #${refId}`,
    });

    addRecord({
      title: `Equipment Invoice #${refId}`,
      category: 'invoices',
      member: 'Self',
      date: today,
      size: '450 KB',
      provider: 'ArogyaPulse MedTech Care',
      accent: 'primary',
      notes: `${equipment.name} (${mode === 'rent' ? `Rental ${planLabel}` : 'Buy'}) · Total ₹${totalDueNow.toLocaleString('en-IN')}`,
    });

    setBookedRef(refId);
    showToast(`${equipment.name} booked for delivery`, 'secondary');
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
              Medical Equipment
            </h1>
          </div>
          <span className="text-xs font-semibold text-primary whitespace-nowrap">Rent or Buy</span>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 flex flex-col gap-5">
        {/* Equipment Catalog Switcher */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {EQUIPMENT_CATALOG.map((item) => {
            const active = item.id === equipment.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedEquipmentId(item.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border whitespace-nowrap shrink-0 transition cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary border-primary glow-cyan'
                    : 'bg-surface-container border-outline text-on-surface-variant hover:text-on-surface hover:border-primary/60'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Product Card */}
          <article className="lg:col-span-7 bg-surface-container border border-outline rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
            <div className="relative rounded-xl overflow-hidden border border-outline bg-surface-deep aspect-video">
              <FallbackImage
                src={equipment.image}
                alt={equipment.name}
                fallbackIcon={equipment.icon}
                fallbackLabel={equipment.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container/95 border border-primary text-on-primary-container text-xs font-semibold backdrop-blur-sm">
                <Icon name="build" size={14} className="text-primary" />
                {equipment.badge}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-xl sm:text-2xl font-bold text-on-surface">
                {equipment.name}
              </h2>
              <p className="text-sm text-on-surface-variant">{equipment.specs}</p>
            </div>

            {/* Prominent Rent vs Buy Glowing Toggle Pill */}
            <div className="grid grid-cols-2 gap-1.5 bg-surface-container-low border border-outline rounded-full p-1">
              <button
                type="button"
                onClick={() => setMode('rent')}
                className={`py-2.5 px-3 rounded-full text-sm font-semibold text-center tabular-nums transition cursor-pointer ${
                  mode === 'rent'
                    ? 'bg-primary text-on-primary glow-cyan'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Rent ₹{equipment.rentMonthly.toLocaleString('en-IN')}/mo
              </button>
              <button
                type="button"
                onClick={() => setMode('buy')}
                className={`py-2.5 px-3 rounded-full text-sm font-semibold text-center tabular-nums transition cursor-pointer ${
                  mode === 'buy'
                    ? 'bg-primary text-on-primary glow-cyan'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Buy ₹{equipment.buyPrice.toLocaleString('en-IN')}
              </button>
            </div>
          </article>

          {/* Right Column: Rental Duration + Cost Breakdown */}
          <aside className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-24">
            {mode === 'rent' && (
              <section className="flex flex-col gap-2.5">
                <h3 className="font-title text-base font-semibold text-on-surface">
                  Rental Duration
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'week', label: '1 Week' },
                      { id: 'month', label: '1 Month' },
                      { id: 'quarter', label: '3 Months' },
                    ] as Array<{ id: RentalPlan; label: string }>
                  ).map((opt) => {
                    const active = plan === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPlan(opt.id)}
                        aria-pressed={active}
                        className={`py-2.5 px-3 rounded-full text-sm font-semibold text-center border transition cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-primary text-on-primary border-primary glow-cyan'
                            : 'bg-surface-container border-outline-variant text-on-surface hover:border-primary'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Transparent Cost Breakdown */}
            <section className="bg-surface-container border border-outline rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
              <h3 className="font-title text-base font-semibold text-on-surface">Cost Breakdown</h3>

              {mode === 'rent' ? (
                <>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-on-surface-variant">Rental Charge ({planLabel})</span>
                    <span className="text-on-surface tabular-nums">
                      ₹{rentalFee.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-on-surface-variant">Refundable Security Deposit</span>
                    <span className="text-on-surface tabular-nums">
                      ₹{equipment.deposit.toLocaleString('en-IN')}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-on-surface-variant">Outright Purchase Price</span>
                    <span className="text-on-surface tabular-nums">
                      ₹{equipment.buyPrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-on-surface-variant">Manufacturer Warranty</span>
                    <span className="text-secondary font-semibold">1 Year Included</span>
                  </div>
                </>
              )}

              <div className="flex items-center justify-between text-sm">
                <span className="text-on-surface-variant">Setup &amp; Technician Demo Fee</span>
                <span className="text-secondary font-semibold">FREE</span>
              </div>

              <div className="pt-3 border-t border-outline flex items-center justify-between">
                <span className="font-semibold text-on-surface">Total Due Now</span>
                <span className="font-headline text-2xl font-bold text-primary tabular-nums">
                  ₹{totalDueNow.toLocaleString('en-IN')}
                </span>
              </div>

              <button
                type="button"
                onClick={handleBookEquipment}
                className="hidden lg:inline-flex mt-2 w-full items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong hover:brightness-105 transition cursor-pointer"
              >
                Book Equipment
              </button>
            </section>
          </aside>
        </div>
      </main>

      {/* Sticky Bottom Bar (Mobile) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container/95 backdrop-blur-md border-t border-outline-variant px-4 py-3.5 flex items-center justify-between gap-4">
        <div>
          <span className="block text-xs font-semibold text-on-surface-variant">
            {mode === 'rent' ? 'Deposit Refundable' : '1-Yr Warranty'}
          </span>
          <span className="font-headline text-xl font-bold text-on-surface tabular-nums">
            ₹{totalDueNow.toLocaleString('en-IN')}
          </span>
        </div>
        <button
          type="button"
          onClick={handleBookEquipment}
          className="flex-1 max-w-[230px] inline-flex items-center justify-center px-5 py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong cursor-pointer whitespace-nowrap"
        >
          Book Equipment
        </button>
      </div>

      {/* Confirmation Modal */}
      <Modal
        open={Boolean(bookedRef)}
        onClose={() => setBookedRef(null)}
        title="Equipment Order Confirmed"
        subtitle={bookedRef ? `Reference #${bookedRef}` : ''}
      >
        <div className="flex flex-col items-center text-center gap-4">
          <span className="w-14 h-14 rounded-full bg-secondary-container border border-secondary flex items-center justify-center glow-green">
            <Icon name="check_circle" size={32} className="text-secondary" />
          </span>
          <p className="text-sm text-on-surface-variant">
            Our biomedical technician will deliver, install, and demonstrate the{' '}
            <strong className="text-on-surface">{equipment.name}</strong> within 24 hours.
          </p>
          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={() => {
                setBookedRef(null);
                navigate('records');
              }}
              className="px-4 py-2.5 rounded-full bg-surface-container-low border border-primary text-primary text-sm font-semibold cursor-pointer"
            >
              View Invoice
            </button>
            <button
              type="button"
              onClick={() => {
                setBookedRef(null);
                navigate('profile');
              }}
              className="px-4 py-2.5 rounded-full bg-primary text-on-primary text-sm font-semibold cursor-pointer"
            >
              Track Order
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
