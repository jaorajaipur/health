import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DIAGNOSTIC_PACKAGES,
  INITIAL_BOOKINGS,
  INITIAL_CLAIMS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROFILE,
  INITIAL_RECORDS,
  MEDICINES,
} from '../data/catalog';
import type {
  BookingEntry,
  CartItem,
  HealthRecord,
  InsuranceClaim,
  NotificationItem,
  RouteId,
  UserProfile,
} from '../types/app';

interface PersistedState {
  cart: CartItem[];
  attachedRxId: string | null;
  records: HealthRecord[];
  claims: InsuranceClaim[];
  bookings: BookingEntry[];
  notifications: NotificationItem[];
  profile: UserProfile;
  opdWalletBalance: number;
}

const STORAGE_KEY = 'arogyapulse_state_v1';

const DEFAULT_STATE: PersistedState = {
  cart: [
    { id: 'cart-1', medicineId: 'atorva-gold-20', quantity: 1, usingGeneric: false },
    { id: 'cart-2', medicineId: 'neurobion-forte-d3', quantity: 1, usingGeneric: false },
  ],
  attachedRxId: null,
  records: INITIAL_RECORDS,
  claims: INITIAL_CLAIMS,
  bookings: INITIAL_BOOKINGS,
  notifications: INITIAL_NOTIFICATIONS,
  profile: INITIAL_PROFILE,
  opdWalletBalance: 12500,
};

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile ?? {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface ToastMessage {
  id: number;
  text: string;
  tone: 'primary' | 'secondary' | 'warning' | 'error';
}

interface AppContextValue {
  route: RouteId;
  navigate: (route: RouteId) => void;
  selectedPackageId: string;
  setSelectedPackageId: (id: string) => void;
  selectedEquipmentId: string;
  setSelectedEquipmentId: (id: string) => void;
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (medicineId: string, usingGeneric?: boolean) => void;
  updateCartQty: (medicineId: string, delta: number) => void;
  toggleGenericSwitch: (medicineId: string) => void;
  clearCart: () => void;
  attachedRxId: string | null;
  setAttachedRxId: (id: string | null) => void;
  records: HealthRecord[];
  addRecord: (record: Omit<HealthRecord, 'id'>) => HealthRecord;
  claims: InsuranceClaim[];
  addClaim: (claim: Omit<InsuranceClaim, 'id' | 'step' | 'status' | 'date'>) => InsuranceClaim;
  bookings: BookingEntry[];
  addBooking: (booking: Omit<BookingEntry, 'id'>) => BookingEntry;
  notifications: NotificationItem[];
  unreadCount: number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  profile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => void;
  opdWalletBalance: number;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  toast: ToastMessage | null;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<RouteId>('home');
  const [selectedPackageId, setSelectedPackageId] = useState<string>(DIAGNOSTIC_PACKAGES[0].id);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string>('icu-bed-5fn');
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'primary') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  const navigate = useCallback((nextRoute: RouteId) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addToCart = useCallback(
    (medicineId: string, usingGeneric = false) => {
      const med = MEDICINES.find((m) => m.id === medicineId);
      if (!med) return;
      setState((prev) => {
        const existing = prev.cart.find((c) => c.medicineId === medicineId);
        if (existing) {
          return {
            ...prev,
            cart: prev.cart.map((c) =>
              c.medicineId === medicineId ? { ...c, quantity: c.quantity + 1 } : c
            ),
          };
        }
        return {
          ...prev,
          cart: [...prev.cart, { id: `cart-${Date.now()}`, medicineId, quantity: 1, usingGeneric }],
        };
      });
      showToast(`Added ${med.name} to cart`, 'primary');
    },
    [showToast]
  );

  const updateCartQty = useCallback((medicineId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((c) => (c.medicineId === medicineId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0),
    }));
  }, []);

  const toggleGenericSwitch = useCallback(
    (medicineId: string) => {
      const med = MEDICINES.find((m) => m.id === medicineId);
      if (!med?.genericSubstitute) return;
      setState((prev) => {
        const item = prev.cart.find((c) => c.medicineId === medicineId);
        if (!item) return prev;
        const nextUsing = !item.usingGeneric;
        showToast(
          nextUsing
            ? `Switched to ${med.genericSubstitute!.name} (save ${med.genericSubstitute!.savingsPercent}%)`
            : `Switched back to ${med.name}`,
          nextUsing ? 'secondary' : 'primary'
        );
        return {
          ...prev,
          cart: prev.cart.map((c) =>
            c.medicineId === medicineId ? { ...c, usingGeneric: nextUsing } : c
          ),
        };
      });
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [], attachedRxId: null }));
  }, []);

  const setAttachedRxId = useCallback((id: string | null) => {
    setState((prev) => ({ ...prev, attachedRxId: id }));
  }, []);

  const addRecord = useCallback((record: Omit<HealthRecord, 'id'>): HealthRecord => {
    const entry: HealthRecord = { ...record, id: `rec-${Date.now()}` };
    setState((prev) => ({ ...prev, records: [entry, ...prev.records] }));
    return entry;
  }, []);

  const addClaim = useCallback(
    (claim: Omit<InsuranceClaim, 'id' | 'step' | 'status' | 'date'>): InsuranceClaim => {
      const code = `CLM-${Math.floor(4100 + Math.random() * 5000)}`;
      const entry: InsuranceClaim = {
        ...claim,
        id: code,
        title: `Active Claim #${code}`,
        status: 'Submitted',
        step: 1,
        date: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      };
      setState((prev) => ({
        ...prev,
        claims: [entry, ...prev.claims],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: `Claim #${code} Submitted`,
            description: `${claim.category} claim of ₹${claim.amount.toLocaleString('en-IN')} queued for TPA review.`,
            time: 'Just now',
            read: false,
            targetRoute: 'insurance',
            tone: 'primary',
          },
          ...prev.notifications,
        ],
      }));
      return entry;
    },
    []
  );

  const addBooking = useCallback((booking: Omit<BookingEntry, 'id'>): BookingEntry => {
    const entry: BookingEntry = { ...booking, id: `bk-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      bookings: [entry, ...prev.bookings],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: `${booking.type} Confirmed`,
          description: `${booking.title} — ₹${booking.amount.toLocaleString('en-IN')}`,
          time: 'Just now',
          read: false,
          targetRoute: 'profile',
          tone: 'secondary',
        },
        ...prev.notifications,
      ],
    }));
    return entry;
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const { cartCount, cartTotal } = useMemo(() => {
    let count = 0;
    let total = 0;
    for (const item of state.cart) {
      const med = MEDICINES.find((m) => m.id === item.medicineId);
      if (!med) continue;
      count += item.quantity;
      const unitPrice = item.usingGeneric && med.genericSubstitute ? med.genericSubstitute.price : med.price;
      total += unitPrice * item.quantity;
    }
    return { cartCount: count, cartTotal: total };
  }, [state.cart]);

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        selectedPackageId,
        setSelectedPackageId,
        selectedEquipmentId,
        setSelectedEquipmentId,
        cart: state.cart,
        cartCount,
        cartTotal,
        addToCart,
        updateCartQty,
        toggleGenericSwitch,
        clearCart,
        attachedRxId: state.attachedRxId,
        setAttachedRxId,
        records: state.records,
        addRecord,
        claims: state.claims,
        addClaim,
        bookings: state.bookings,
        addBooking,
        notifications: state.notifications,
        unreadCount,
        markAllNotificationsRead,
        markNotificationRead,
        profile: state.profile,
        updateProfile,
        opdWalletBalance: state.opdWalletBalance,
        showToast,
        toast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
