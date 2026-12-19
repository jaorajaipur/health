import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';
import {
  CAREGIVERS,
  DIAGNOSTIC_PACKAGES,
  EQUIPMENT_CATALOG,
  LOCATIONS,
  MEDICINES,
} from '../data/catalog';
import type { RouteId } from '../types/app';

const CORE_SERVICES: Array<{
  id: RouteId;
  title: string;
  subtitle: string;
  icon: string;
  tone: 'primary' | 'secondary' | 'tertiary';
}> = [
  { id: 'pharmacy', title: 'Order Medicines', subtitle: '2-hr express', icon: 'medication', tone: 'primary' },
  { id: 'diagnostics', title: 'Lab Tests', subtitle: 'Home collection', icon: 'biotech', tone: 'secondary' },
  { id: 'symptom-checker', title: 'Doctor Consult', subtitle: 'Video & clinic', icon: 'video_call', tone: 'primary' },
  { id: 'nursing', title: 'Home Nursing', subtitle: 'Pre/Post-op & day care', icon: 'medical_services', tone: 'secondary' },
  { id: 'equipment', title: 'Medical Equipment', subtitle: 'Rent/Buy beds, wheelchairs', icon: 'accessible', tone: 'primary' },
  { id: 'insurance', title: 'Insurance & Claims', subtitle: 'Policies & OPD cover', icon: 'shield_with_heart', tone: 'tertiary' },
];

export function HomeHubPage() {
  const {
    navigate,
    cartCount,
    unreadCount,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    profile,
    updateProfile,
    setSelectedPackageId,
    setSelectedEquipmentId,
    addToCart,
    showToast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [notifModalOpen, setNotifModalOpen] = useState(false);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ id: string; title: string; subtitle: string; tag: string; action: () => void }> = [];

    MEDICINES.forEach((m) => {
      if (m.name.toLowerCase().includes(q) || m.salt.toLowerCase().includes(q)) {
        results.push({
          id: `med-${m.id}`,
          title: m.name,
          subtitle: `${m.salt} · ₹${m.price}`,
          tag: 'Medicine',
          action: () => {
            addToCart(m.id);
            navigate('pharmacy');
          },
        });
      }
    });
    DIAGNOSTIC_PACKAGES.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q)) {
        results.push({
          id: `pkg-${p.id}`,
          title: p.shortName,
          subtitle: `${p.summary} · ₹${p.price.toLocaleString('en-IN')}`,
          tag: 'Lab Test',
          action: () => {
            setSelectedPackageId(p.id);
            navigate('diagnostics');
          },
        });
      }
    });
    CAREGIVERS.forEach((c) => {
      if (c.name.toLowerCase().includes(q) || c.specialties.join(' ').toLowerCase().includes(q)) {
        results.push({
          id: `cg-${c.id}`,
          title: `Nurse ${c.name}`,
          subtitle: `${c.role} · ₹${c.visitRate}/visit`,
          tag: 'Nursing',
          action: () => navigate('nursing'),
        });
      }
    });
    EQUIPMENT_CATALOG.forEach((e) => {
      if (e.name.toLowerCase().includes(q) || e.specs.toLowerCase().includes(q)) {
        results.push({
          id: `eq-${e.id}`,
          title: e.name,
          subtitle: `Rent ₹${e.rentMonthly}/mo · Buy ₹${e.buyPrice.toLocaleString('en-IN')}`,
          tag: 'Equipment',
          action: () => {
            setSelectedEquipmentId(e.id);
            navigate('equipment');
          },
        });
      }
    });
    return results.slice(0, 6);
  }, [query, addToCart, navigate, setSelectedEquipmentId, setSelectedPackageId]);

  const handleBookPackage = (id: string) => {
    setSelectedPackageId(id);
    navigate('diagnostics');
  };

  return (
    <div className="flex flex-col pb-28 lg:pb-12">
      {/* Compact Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-surface/92 backdrop-blur-md border-b border-outline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-3.5 pb-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setLocationModalOpen(true)}
            className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer group"
          >
            <span className="w-9 h-9 rounded-full bg-surface-container border border-primary flex items-center justify-center shrink-0 glow-cyan">
              <Icon name="location_on" size={18} className="text-primary" />
            </span>
            <span className="min-w-0 block">
              <span className="block text-xs font-semibold text-on-surface-variant">
                Delivering to
              </span>
              <span className="flex items-center gap-1 text-sm font-semibold text-on-surface truncate group-hover:text-primary transition-colors">
                {profile.location}
                <Icon name="expand_more" size={16} className="text-primary shrink-0" />
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setNotifModalOpen(true)}
              aria-label="Notifications"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container border border-outline text-on-surface hover:border-primary transition-colors cursor-pointer"
            >
              <Icon name="notifications" size={20} />
              {unreadCount > 0 && (
                <span
                  aria-label={`${unreadCount} unread alerts`}
                  className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-error border border-surface-container"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('pharmacy')}
              aria-label={`Pharmacy Cart with ${cartCount} items`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container border border-outline text-on-surface hover:border-primary transition-colors cursor-pointer"
            >
              <Icon name="shopping_cart" size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-primary text-on-primary text-xs font-bold tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 flex flex-col gap-5 lg:gap-7">
        {/* Top Row: Search + AI Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Glowing Cyan Search Bar */}
          <div className="lg:col-span-7 relative">
            <div className="bg-surface-container/95 backdrop-blur-md border border-primary rounded-xl px-4 py-3 flex items-center gap-3 glow-cyan">
              <Icon name="search" size={20} className="text-primary shrink-0" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicines, tests, nurses, or equipment..."
                aria-label="Search medicines, tests, nurses, or equipment"
                className="w-full bg-transparent border-0 p-0 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-0"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="text-on-surface-variant hover:text-primary shrink-0 cursor-pointer"
                >
                  <Icon name="close" size={18} />
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('records')}
                aria-label="Scan prescription with camera"
                className="text-on-surface-variant hover:text-primary shrink-0 cursor-pointer"
              >
                <Icon name="photo_camera" size={20} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuery('Full Body');
                  showToast('Voice filter ready — showing Full Body packages', 'primary');
                }}
                aria-label="Voice search"
                className="text-on-surface-variant hover:text-primary shrink-0 cursor-pointer"
              >
                <Icon name="mic" size={20} />
              </button>
            </div>

            {query.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-2 z-20 bg-surface-container border border-outline-variant rounded-xl shadow-[0_12px_32px_rgba(0,0,0,0.55)] overflow-hidden">
                {searchResults.length > 0 ? (
                  <ul className="divide-y divide-outline">
                    {searchResults.map((res) => (
                      <li key={res.id}>
                        <button
                          type="button"
                          onClick={res.action}
                          className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-surface-container-high transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-on-surface truncate">{res.title}</p>
                            <p className="text-xs text-on-surface-variant truncate">{res.subtitle}</p>
                          </div>
                          <span className="text-xs font-semibold text-primary whitespace-nowrap shrink-0">
                            {res.tag} →
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-4 text-sm text-on-surface-variant">
                    No direct matches for &ldquo;{query}&rdquo;. Try checking symptoms with AI Triage.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Neon Violet AI Symptom Checker Pill Banner */}
          <button
            type="button"
            onClick={() => navigate('symptom-checker')}
            className="lg:col-span-5 w-full bg-tertiary-container/60 border border-tertiary rounded-full px-4 py-2.5 flex items-center justify-between gap-2.5 glow-violet hover:bg-tertiary-container/90 transition-colors cursor-pointer text-left"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shrink-0">
                <Icon name="auto_awesome" size={17} />
              </span>
              <span className="text-sm font-medium text-on-surface truncate">
                Feeling unwell? Check symptoms &amp; get care guidance
              </span>
            </span>
            <Icon name="chevron_right" size={20} className="text-tertiary shrink-0" />
          </button>
        </div>

        {/* Quick-Action Banner: Order with a Prescription */}
        <section className="bg-surface-container border border-primary rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 glow-cyan">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-primary-container border border-primary/40 flex items-center justify-center shrink-0">
              <Icon name="prescriptions" size={24} className="text-primary" />
            </div>
            <div className="min-w-0">
              <h2 className="font-headline text-base sm:text-lg font-bold text-on-surface">
                Order with a Prescription
              </h2>
              <p className="text-sm text-on-surface-variant">
                Instant pharmacist verification · 2-hr delivery in {profile.location.split(' ')[0]}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('pharmacy')}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan hover:brightness-105 transition cursor-pointer whitespace-nowrap shrink-0"
          >
            Upload
          </button>
        </section>

        {/* Core Care Services Grid (2x3 mobile, 3x2 desktop) */}
        <section className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-xl font-bold text-on-surface">Core Care Services</h2>
            <span className="text-xs font-semibold text-primary">24/7 Clinical</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 items-stretch">
            {CORE_SERVICES.map((svc) => {
              const borderHover =
                svc.tone === 'secondary'
                  ? 'hover:border-secondary'
                  : svc.tone === 'tertiary'
                    ? 'hover:border-tertiary'
                    : 'hover:border-primary';
              const boxBg =
                svc.tone === 'secondary'
                  ? 'bg-secondary-container text-secondary'
                  : svc.tone === 'tertiary'
                    ? 'bg-tertiary-container text-tertiary'
                    : 'bg-primary-container text-primary';

              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => navigate(svc.id)}
                  className={`h-full bg-surface-container border border-outline ${borderHover} rounded-2xl p-4 sm:p-5 flex flex-col gap-3 text-left transition-all hover:bg-surface-container-high/80 cursor-pointer`}
                >
                  <span className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${boxBg}`}>
                    <Icon name={svc.icon} size={22} />
                  </span>
                  <div>
                    <h3 className="font-title text-base font-semibold text-on-surface leading-snug">
                      {svc.title}
                    </h3>
                    <p className="text-sm text-on-surface-variant mt-0.5">{svc.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Popular Diagnostic Packages */}
        <section className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-xl font-bold text-on-surface">
              Popular Diagnostic Packages
            </h2>
            <button
              type="button"
              onClick={() => navigate('diagnostics')}
              className="text-sm font-semibold text-primary hover:underline cursor-pointer whitespace-nowrap"
            >
              View all
            </button>
          </div>

          <div className="flex lg:grid lg:grid-cols-3 gap-3.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 -mx-4 px-4 lg:mx-0 lg:px-0 snap-x no-scrollbar">
            {DIAGNOSTIC_PACKAGES.map((pkg) => (
              <article
                key={pkg.id}
                className="snap-start shrink-0 w-[280px] sm:w-[310px] lg:w-auto bg-surface-container border border-outline rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-primary/70 transition-colors"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border ${
                        pkg.fastingTone === 'error'
                          ? 'bg-error-container border-error text-on-error-container'
                          : 'bg-warning-container border-warning text-on-warning-container'
                      }`}
                    >
                      {pkg.fastingLabel}
                    </span>
                    <span className="text-secondary whitespace-nowrap">24-hr report</span>
                  </div>
                  <h3 className="font-headline text-lg font-bold text-on-surface leading-snug">
                    {pkg.shortName}
                  </h3>
                  <p className="text-sm text-on-surface-variant">{pkg.summary}</p>
                </div>

                <footer className="pt-3 border-t border-outline flex items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline text-lg font-bold text-primary tabular-nums">
                      ₹{pkg.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-sm text-on-surface-variant line-through tabular-nums">
                      ₹{pkg.mrp.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookPackage(pkg.id)}
                    className="px-4 py-2 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan hover:brightness-105 transition cursor-pointer whitespace-nowrap"
                  >
                    Book
                  </button>
                </footer>
              </article>
            ))}
          </div>
        </section>

        {/* Care Journey Quick-Picks */}
        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-xl font-bold text-on-surface">
            Care Journey Quick-Picks
          </h2>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                addToCart('post-op-kit');
                navigate('pharmacy');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container border border-outline-variant hover:border-primary text-on-surface text-sm font-semibold transition-colors cursor-pointer"
            >
              <Icon name="healing" size={18} className="text-primary" />
              Post-Surgery Kit
            </button>
            <button
              type="button"
              onClick={() => navigate('nursing')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container border border-outline-variant hover:border-secondary text-on-surface text-sm font-semibold transition-colors cursor-pointer"
            >
              <Icon name="elderly" size={18} className="text-secondary" />
              Elderly Day Care
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedEquipmentId('wheelchair-pro');
                navigate('equipment');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container border border-outline-variant hover:border-primary text-on-surface text-sm font-semibold transition-colors cursor-pointer"
            >
              <Icon name="accessible_forward" size={18} className="text-primary" />
              Wheelchair Rental
            </button>
          </div>
        </section>
      </main>

      {/* Location Selector Modal */}
      <Modal
        open={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        title="Select Delivery Location"
        subtitle="Express 2-hr pharmacy & home lab availability updates by pincode."
      >
        <div className="flex flex-col gap-2">
          {LOCATIONS.map((loc) => {
            const active = profile.location === loc;
            return (
              <button
                key={loc}
                type="button"
                onClick={() => {
                  updateProfile({ location: loc });
                  setLocationModalOpen(false);
                  showToast(`Delivery location set to ${loc}`, 'primary');
                }}
                className={`px-4 py-3 rounded-xl border flex items-center justify-between gap-3 text-left cursor-pointer transition-colors ${
                  active
                    ? 'bg-primary-container/50 border-primary text-on-surface'
                    : 'bg-surface-container-low border-outline hover:border-primary/60 text-on-surface-variant'
                }`}
              >
                <span className="flex items-center gap-2.5 font-semibold text-sm">
                  <Icon name="location_on" size={18} className={active ? 'text-primary' : 'text-on-surface-variant'} />
                  {loc}
                </span>
                {active && <Icon name="check_circle" size={18} className="text-primary" />}
              </button>
            );
          })}
        </div>
      </Modal>

      {/* Notifications Drawer Modal */}
      <Modal
        open={notifModalOpen}
        onClose={() => setNotifModalOpen(false)}
        title="Care Alerts & Updates"
        subtitle={`${unreadCount} unread notifications`}
      >
        <div className="flex flex-col gap-3">
          {unreadCount > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Mark all read
              </button>
            </div>
          )}
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                markNotificationRead(n.id);
                setNotifModalOpen(false);
                navigate(n.targetRoute);
              }}
              className={`w-full p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                n.read
                  ? 'bg-surface-container-low border-outline opacity-80'
                  : 'bg-surface-container-high/50 border-primary/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-on-surface">{n.title}</p>
                <span className="text-xs text-on-surface-variant shrink-0">{n.time}</span>
              </div>
              <p className="text-xs text-on-surface-variant mt-1">{n.description}</p>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
