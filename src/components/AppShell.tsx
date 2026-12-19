import React from 'react';
import { useApp } from '../context/AppContext';
import type { RouteId } from '../types/app';
import { Icon } from './Icon';

interface NavEntry {
  id: RouteId;
  label: string;
  icon: string;
  section?: 'primary' | 'care';
}

const DESKTOP_NAV_PRIMARY: NavEntry[] = [
  { id: 'home', label: 'Home Hub', icon: 'home' },
  { id: 'symptom-checker', label: 'AI Symptom Triage', icon: 'auto_awesome' },
  { id: 'records', label: 'Health Records', icon: 'folder_shared' },
  { id: 'insurance', label: 'Insurance Vault', icon: 'verified_user' },
  { id: 'profile', label: 'Profile & Orders', icon: 'person' },
];

const DESKTOP_NAV_CARE: NavEntry[] = [
  { id: 'pharmacy', label: 'Pharmacy & Rx', icon: 'medication' },
  { id: 'diagnostics', label: 'Lab Diagnostics', icon: 'biotech' },
  { id: 'nursing', label: 'Home Nursing', icon: 'medical_services' },
  { id: 'equipment', label: 'Medical Equipment', icon: 'accessible' },
];

const MOBILE_TABS: Array<{ id: RouteId; label: string; icon: string; match: RouteId[] }> = [
  { id: 'home', label: 'Home', icon: 'home', match: ['home'] },
  { id: 'nursing', label: 'Services', icon: 'grid_view', match: ['nursing', 'pharmacy', 'diagnostics', 'equipment', 'symptom-checker'] },
  { id: 'records', label: 'Records', icon: 'folder_shared', match: ['records'] },
  { id: 'insurance', label: 'Insurance', icon: 'verified_user', match: ['insurance'] },
  { id: 'profile', label: 'Profile', icon: 'person', match: ['profile'] },
];

const HIDE_BOTTOM_NAV_ON: RouteId[] = ['pharmacy', 'diagnostics', 'symptom-checker', 'nursing', 'equipment'];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { route, navigate, cartCount, unreadCount, toast } = useApp();
  const showMobileBottomNav = !HIDE_BOTTOM_NAV_ON.includes(route);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Left Navigation Sidebar */}
      <aside
        aria-label="Workspace Navigation"
        className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 shrink-0 sticky top-0 h-screen bg-surface-deep/90 backdrop-blur-md border-r border-outline px-4 py-6 justify-between"
      >
        <div className="flex flex-col gap-7 overflow-y-auto no-scrollbar">
          {/* Brand */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-3 px-2 text-left cursor-pointer group"
          >
            <span className="w-10 h-10 rounded-xl bg-primary/15 border border-primary flex items-center justify-center shrink-0 glow-cyan">
              <Icon name="ecg_heart" size={22} className="text-primary" filled />
            </span>
            <span className="font-headline text-xl font-bold tracking-tight text-on-surface whitespace-nowrap">
              Arogya<span className="text-primary">Pulse</span>
            </span>
          </button>

          {/* Primary Navigation */}
          <nav className="flex flex-col gap-1">
            <span className="px-3 mb-1.5 text-xs font-semibold text-on-surface-variant/80">
              Overview
            </span>
            {DESKTOP_NAV_PRIMARY.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? item.id === 'symptom-checker'
                        ? 'bg-tertiary-container border border-tertiary text-on-surface glow-violet'
                        : 'bg-surface-container border border-primary/70 text-primary glow-cyan'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      name={item.icon}
                      size={20}
                      filled={active}
                      className={
                        active
                          ? item.id === 'symptom-checker'
                            ? 'text-tertiary'
                            : 'text-primary'
                          : 'text-on-surface-variant'
                      }
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'profile' && unreadCount > 0 && (
                    <span className="min-w-5 h-5 px-1.5 rounded-full bg-error text-on-error text-xs font-bold inline-flex items-center justify-center tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Clinical Services */}
          <nav className="flex flex-col gap-1">
            <span className="px-3 mb-1.5 text-xs font-semibold text-on-surface-variant/80">
              Care Services
            </span>
            {DESKTOP_NAV_CARE.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-surface-container border border-primary/70 text-primary glow-cyan'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      name={item.icon}
                      size={20}
                      filled={active}
                      className={active ? 'text-primary' : 'text-on-surface-variant'}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'pharmacy' && cartCount > 0 && (
                    <span className="min-w-5 h-5 px-1.5 rounded-full bg-primary text-on-primary text-xs font-bold inline-flex items-center justify-center tabular-nums">
                      {cartCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Emergency Footer Card */}
        <div className="pt-4 border-t border-outline mt-4">
          <div className="rounded-xl bg-error-container/50 border border-error/50 p-3.5 flex items-start gap-2.5">
            <Icon name="emergency" size={18} className="text-error shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-on-error-container">24/7 Emergency</p>
              <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
                Ambulance: 108 / 112
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col relative">
        {children}
      </div>

      {/* Floating Dark Glass 5-Tab Bottom Navigation Bar (Mobile / Tablet) */}
      {showMobileBottomNav && (
        <nav
          aria-label="Primary Navigation"
          className="lg:hidden fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[440px] z-40 bg-surface-container/92 backdrop-blur-md border border-outline-variant rounded-xl px-2 py-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.65)]"
        >
          <ul className="grid grid-cols-5 items-center">
            {MOBILE_TABS.map((tab) => {
              const active = tab.match.includes(route);
              return (
                <li key={tab.id}>
                  <button
                    type="button"
                    onClick={() => navigate(tab.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1 rounded-lg transition-colors cursor-pointer ${
                      active ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <Icon
                      name={tab.icon}
                      size={22}
                      filled={active}
                      className={active ? 'drop-shadow-[0_0_8px_rgba(0,245,212,0.65)]' : ''}
                    />
                    <span className="text-[11px] font-semibold leading-tight whitespace-nowrap">
                      {tab.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-4 right-4 z-[60] max-w-sm px-4 py-3 rounded-xl border backdrop-blur-md shadow-[0_10px_28px_rgba(0,0,0,0.55)] flex items-center gap-2.5 text-sm font-semibold ${
            toast.tone === 'secondary'
              ? 'bg-secondary-container/95 border-secondary text-on-secondary-container'
              : toast.tone === 'warning'
                ? 'bg-warning-container/95 border-warning text-on-warning-container'
                : toast.tone === 'error'
                  ? 'bg-error-container/95 border-error text-on-error-container'
                  : 'bg-surface-container/95 border-primary text-on-surface'
          }`}
        >
          <Icon
            name={
              toast.tone === 'secondary'
                ? 'check_circle'
                : toast.tone === 'error'
                  ? 'error'
                  : toast.tone === 'warning'
                    ? 'warning'
                    : 'info'
            }
            size={18}
            className="shrink-0"
          />
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
