import React, { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';
import { MEDICINES } from '../data/catalog';

export function PharmacyCartPage() {
  const {
    navigate,
    cart,
    cartCount,
    cartTotal,
    addToCart,
    updateCartQty,
    toggleGenericSwitch,
    clearCart,
    attachedRxId,
    setAttachedRxId,
    records,
    addRecord,
    addBooking,
    profile,
    showToast,
  } = useApp();

  const [rxModalOpen, setRxModalOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [checkoutDone, setCheckoutDone] = useState<{ orderId: string; total: number } | null>(null);

  const rxRecords = useMemo(
    () => records.filter((r) => r.category === 'prescriptions'),
    [records]
  );

  const attachedRx = useMemo(
    () => rxRecords.find((r) => r.id === attachedRxId) ?? null,
    [rxRecords, attachedRxId]
  );

  const needsRx = useMemo(
    () =>
      cart.some((item) => {
        const med = MEDICINES.find((m) => m.id === item.medicineId);
        return Boolean(med?.rxRequired);
      }),
    [cart]
  );

  const totalSavings = useMemo(() => {
    return cart.reduce((acc, item) => {
      const med = MEDICINES.find((m) => m.id === item.medicineId);
      if (!med) return acc;
      const unitPrice = item.usingGeneric && med.genericSubstitute ? med.genericSubstitute.price : med.price;
      return acc + Math.max(0, med.mrp - unitPrice) * item.quantity;
    }, 0);
  }, [cart]);

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const entry = addRecord({
      title: file.name.replace(/\.[^/.]+$/, ''),
      category: 'prescriptions',
      member: 'Self',
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      size: `${Math.max(120, Math.round(file.size / 1024))} KB`,
      provider: 'Uploaded via Pharmacy Cart',
      accent: 'primary',
      fileName: file.name,
    });
    setAttachedRxId(entry.id);
    setRxModalOpen(false);
    showToast(`Attached ${file.name} to order`, 'secondary');
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    if (needsRx && !attachedRx) {
      setRxModalOpen(true);
      showToast('Please attach a prescription for Rx items', 'warning');
      return;
    }
    const orderId = `ORD-${Math.floor(7000 + Math.random() * 2900)}`;
    const today = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const summary = cart
      .map((item) => {
        const med = MEDICINES.find((m) => m.id === item.medicineId);
        if (!med) return '';
        const name = item.usingGeneric && med.genericSubstitute ? med.genericSubstitute.name : med.name;
        return `${name} ×${item.quantity}`;
      })
      .filter(Boolean)
      .join(', ');

    addBooking({
      type: 'Pharmacy',
      title: `Express Order #${orderId}`,
      date: today,
      slot: 'Arriving today by 05:45 PM',
      amount: cartTotal,
      status: 'In Transit',
      details: summary,
    });
    addRecord({
      title: `Pharmacy Invoice #${orderId}`,
      category: 'invoices',
      member: 'Self',
      date: today,
      size: '380 KB',
      provider: 'ArogyaPulse Express Pharmacy',
      accent: 'tertiary',
      notes: `Paid ₹${cartTotal.toLocaleString('en-IN')} · ${summary}`,
    });
    const snapshotTotal = cartTotal;
    clearCart();
    setCheckoutDone({ orderId, total: snapshotTotal });
  };

  const availableToAdd = MEDICINES.filter((m) => !cart.some((c) => c.medicineId === m.id));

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
            <div className="min-w-0">
              <h1 className="font-headline text-xl font-bold text-on-surface leading-tight truncate">
                Pharmacy Cart
              </h1>
              <p className="text-xs font-semibold text-primary truncate">
                {cartCount} {cartCount === 1 ? 'item' : 'items'} · {profile.location}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container border border-primary text-on-primary-container text-xs font-semibold shrink-0 whitespace-nowrap">
            <Icon name="bolt" size={14} className="text-primary" />
            2-hr Express
          </span>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5">
        {cart.length === 0 ? (
          <section className="bg-surface-container border border-outline rounded-2xl p-8 text-center flex flex-col items-center gap-4">
            <span className="w-14 h-14 rounded-2xl bg-primary-container border border-primary/40 flex items-center justify-center">
              <Icon name="medication" size={28} className="text-primary" />
            </span>
            <div>
              <h2 className="font-headline text-xl font-bold text-on-surface">Your pharmacy cart is empty</h2>
              <p className="text-sm text-on-surface-variant mt-1">
                Browse essential medicines, OTC recovery kits, or upload a prescription.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCatalogOpen(true)}
              className="px-6 py-2.5 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan cursor-pointer"
            >
              Browse Medicines
            </button>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Cart Items Column */}
            <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-4">
              {cart.map((item) => {
                const med = MEDICINES.find((m) => m.id === item.medicineId);
                if (!med) return null;
                const displayName =
                  item.usingGeneric && med.genericSubstitute ? med.genericSubstitute.name : med.name;
                const unitPrice =
                  item.usingGeneric && med.genericSubstitute ? med.genericSubstitute.price : med.price;

                return (
                  <article
                    key={item.id}
                    className="bg-surface-container border border-outline rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          {med.rxRequired ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-error-container border border-error text-on-error-container text-xs font-semibold">
                              Rx Required
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-on-surface-variant">
                              OTC
                            </span>
                          )}
                          <span className="text-xs text-on-surface-variant">{med.pack}</span>
                          {item.usingGeneric && med.genericSubstitute && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary-container border border-secondary text-on-secondary-container text-xs font-semibold">
                              Generic Active
                            </span>
                          )}
                        </div>
                        <h2 className="font-headline text-lg font-bold text-on-surface mt-1">
                          {displayName}
                        </h2>
                        <p className="font-mono text-xs sm:text-[13px] font-semibold text-primary">
                          {med.salt}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-outline">
                      <div className="flex items-baseline gap-2">
                        <span className="font-headline text-lg font-bold text-on-surface tabular-nums">
                          ₹{(unitPrice * item.quantity).toLocaleString('en-IN')}
                        </span>
                        <span className="text-sm text-on-surface-variant line-through tabular-nums">
                          ₹{(med.mrp * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>

                      {/* Neon-Bordered Quantity Stepper */}
                      <div className="inline-flex items-center rounded-full border border-primary bg-surface-container-low p-0.5">
                        <button
                          type="button"
                          onClick={() => updateCartQty(med.id, -1)}
                          aria-label={`Decrease quantity of ${displayName}`}
                          className="w-9 h-9 rounded-full flex items-center justify-center text-primary hover:bg-primary-container cursor-pointer transition-colors"
                        >
                          <Icon name={item.quantity === 1 ? 'delete' : 'remove'} size={18} />
                        </button>
                        <span className="px-3.5 text-sm font-semibold text-on-surface tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(med.id, 1)}
                          aria-label={`Increase quantity of ${displayName}`}
                          className="w-9 h-9 rounded-full flex items-center justify-center text-primary hover:bg-primary-container cursor-pointer transition-colors"
                        >
                          <Icon name="add" size={18} />
                        </button>
                      </div>
                    </div>

                    {/* Glowing Bio-Green Generic Substitute Comparison Card */}
                    {med.genericSubstitute && (
                      <div className="bg-secondary-container/45 border border-secondary rounded-xl p-3.5 flex items-center justify-between gap-3 glow-green">
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Icon name="verified" size={16} className="text-secondary shrink-0" />
                            <span className="text-xs font-semibold text-secondary">
                              {item.usingGeneric
                                ? 'Switched to Generic Substitute'
                                : 'Cheaper Generic Substitute Available'}
                            </span>
                          </div>
                          <p className="text-sm text-on-surface">
                            {med.genericSubstitute.name} • {med.genericSubstitute.salt} • ₹
                            {med.genericSubstitute.price}{' '}
                            <span className="text-secondary font-semibold">
                              (Save {med.genericSubstitute.savingsPercent}%)
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleGenericSwitch(med.id)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition ${
                            item.usingGeneric
                              ? 'bg-surface-container-low border border-secondary text-secondary'
                              : 'bg-secondary text-on-secondary hover:brightness-105'
                          }`}
                        >
                          {item.usingGeneric ? 'Revert' : 'Switch'}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}

              {/* Add More Medicines Shortcut */}
              <button
                type="button"
                onClick={() => setCatalogOpen(true)}
                className="w-full py-3 px-4 rounded-xl border border-dashed border-outline-variant text-primary text-sm font-semibold flex items-center justify-center gap-2 hover:bg-surface-container-low transition-colors cursor-pointer"
              >
                <Icon name="add_circle" size={18} />
                Add more medicines or OTC care
              </button>
            </div>

            {/* Right Summary Column */}
            <aside className="lg:col-span-5 xl:col-span-4 flex flex-col gap-4 lg:sticky lg:top-24">
              {/* Toggleable Upload / Attach Prescription Strip */}
              <section
                className={`bg-surface-container border rounded-2xl p-4 flex items-center justify-between gap-3 ${
                  attachedRx ? 'border-secondary glow-green' : 'border-primary/60'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      attachedRx ? 'bg-secondary-container text-secondary' : 'bg-primary-container text-primary'
                    }`}
                  >
                    <Icon name={attachedRx ? 'task' : 'upload_file'} size={22} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-on-surface truncate">
                      {attachedRx ? attachedRx.title : 'Upload / Attach Prescription'}
                    </h3>
                    <p className="text-xs text-on-surface-variant truncate">
                      {attachedRx
                        ? 'Attached · Pharmacist review ready'
                        : needsRx
                          ? 'Required for Rx medicines in cart'
                          : 'Optional for OTC order'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRxModalOpen(true)}
                  className="px-3.5 py-2 rounded-full border border-primary text-primary text-xs font-semibold shrink-0 hover:bg-primary-container cursor-pointer whitespace-nowrap"
                >
                  {attachedRx ? 'Change' : 'Attach Rx'}
                </button>
              </section>

              {/* Delivery ETA Card */}
              <div className="flex items-center justify-between bg-surface-container-low border border-outline rounded-xl px-4 py-3">
                <div className="flex items-center gap-2 text-sm text-on-surface">
                  <Icon name="local_shipping" size={20} className="text-secondary shrink-0" />
                  <span>
                    Arriving today by <strong className="text-primary">05:45 PM</strong>
                  </span>
                </div>
                <span className="text-xs font-semibold text-secondary whitespace-nowrap">
                  Free Delivery
                </span>
              </div>

              {/* Price Summary */}
              <section className="bg-surface-container border border-outline rounded-2xl p-4 sm:p-5 flex flex-col gap-2.5">
                <h3 className="font-title text-base font-semibold text-on-surface">Bill Summary</h3>
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface-variant">Cart Subtotal</span>
                  <span className="text-on-surface tabular-nums">
                    ₹{cartTotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface-variant">Total Savings</span>
                  <span className="text-secondary font-semibold tabular-nums">
                    −₹{totalSavings.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface-variant">2-hr Express Delivery</span>
                  <span className="text-secondary font-semibold">FREE</span>
                </div>
                <div className="pt-3 border-t border-outline flex justify-between items-center">
                  <span className="font-semibold text-on-surface">Total Payable</span>
                  <span className="font-headline text-xl font-bold text-primary tabular-nums">
                    ₹{cartTotal.toLocaleString('en-IN')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="hidden lg:inline-flex mt-2 w-full items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong hover:brightness-105 transition cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <Icon name="arrow_forward" size={18} />
                </button>
              </section>
            </aside>
          </div>
        )}
      </main>

      {/* Sticky Bottom Checkout Bar (Mobile) */}
      {cart.length > 0 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container/95 backdrop-blur-md border-t border-outline-variant px-4 py-3.5 flex items-center justify-between gap-4">
          <div>
            <span className="block text-xs font-semibold text-on-surface-variant">
              Total Payable
            </span>
            <span className="font-headline text-xl font-bold text-on-surface tabular-nums">
              ₹{cartTotal.toLocaleString('en-IN')}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCheckout}
            className="flex-1 max-w-[240px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong cursor-pointer whitespace-nowrap"
          >
            <span>Proceed to Checkout</span>
            <Icon name="arrow_forward" size={18} />
          </button>
        </div>
      )}

      {/* Attach / Upload Rx Modal */}
      <Modal
        open={rxModalOpen}
        onClose={() => setRxModalOpen(false)}
        title="Attach Prescription"
        subtitle="Upload a photo/PDF or select an encrypted Rx from your Health Records Vault."
      >
        <div className="flex flex-col gap-4">
          <label className="w-full rounded-xl border border-dashed border-primary bg-primary-container/30 p-5 flex flex-col items-center gap-2 text-center cursor-pointer hover:bg-primary-container/50 transition-colors">
            <Icon name="cloud_upload" size={28} className="text-primary" />
            <span className="text-sm font-semibold text-on-surface">Upload Prescription File</span>
            <span className="text-xs text-on-surface-variant">JPG, PNG, or PDF accepted</span>
            <input type="file" accept="image/*,.pdf" onChange={handleUploadFile} className="sr-only" />
          </label>

          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold text-on-surface-variant">
              Or pick from Health Records Vault
            </h3>
            {rxRecords.map((rec) => {
              const selected = attachedRxId === rec.id;
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => {
                    setAttachedRxId(rec.id);
                    setRxModalOpen(false);
                    showToast(`Attached "${rec.title}"`, 'secondary');
                  }}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-left cursor-pointer transition-colors ${
                    selected
                      ? 'bg-secondary-container/40 border-secondary'
                      : 'bg-surface-container-low border-outline hover:border-primary'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-on-surface truncate">{rec.title}</p>
                    <p className="text-xs text-on-surface-variant">
                      {rec.member} · {rec.date}
                    </p>
                  </div>
                  <Icon
                    name={selected ? 'check_circle' : 'add_circle'}
                    size={20}
                    className={selected ? 'text-secondary shrink-0' : 'text-primary shrink-0'}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </Modal>

      {/* Browse More Medicines Modal */}
      <Modal
        open={catalogOpen}
        onClose={() => setCatalogOpen(false)}
        title="Add Medicines & Recovery Kits"
        subtitle="Express 2-hr delivery across Jaipur"
      >
        <div className="flex flex-col gap-3">
          {availableToAdd.length === 0 ? (
            <p className="text-sm text-on-surface-variant">All catalog items are already in your cart.</p>
          ) : (
            availableToAdd.map((med) => (
              <div
                key={med.id}
                className="p-3.5 rounded-xl bg-surface-container-low border border-outline flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-on-surface truncate">{med.name}</p>
                    {med.rxRequired && (
                      <span className="text-[11px] font-semibold text-error">Rx</span>
                    )}
                  </div>
                  <p className="text-xs text-on-surface-variant truncate">{med.salt}</p>
                  <p className="text-xs font-semibold text-primary mt-1 tabular-nums">
                    ₹{med.price} <span className="text-on-surface-variant line-through font-normal">₹{med.mrp}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(med.id)}
                  className="px-3.5 py-2 rounded-full bg-primary text-on-primary text-xs font-semibold cursor-pointer shrink-0"
                >
                  Add
                </button>
              </div>
            ))
          )}
        </div>
      </Modal>

      {/* Order Confirmation Modal */}
      <Modal
        open={Boolean(checkoutDone)}
        onClose={() => setCheckoutDone(null)}
        title="Order Confirmed"
        subtitle={checkoutDone ? `Order #${checkoutDone.orderId}` : ''}
      >
        {checkoutDone && (
          <div className="flex flex-col items-center text-center gap-4">
            <span className="w-14 h-14 rounded-full bg-secondary-container border border-secondary flex items-center justify-center glow-green">
              <Icon name="check_circle" size={32} className="text-secondary" />
            </span>
            <div>
              <p className="text-base font-semibold text-on-surface">
                Paid ₹{checkoutDone.total.toLocaleString('en-IN')} · Express Dispatch
              </p>
              <p className="text-sm text-on-surface-variant mt-1">
                Estimated arrival today by <strong className="text-primary">05:45 PM</strong>. Your GST invoice has been saved to your Health Records Vault.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full pt-2">
              <button
                type="button"
                onClick={() => {
                  setCheckoutDone(null);
                  navigate('records');
                }}
                className="px-4 py-2.5 rounded-full bg-surface-container-low border border-primary text-primary text-sm font-semibold cursor-pointer"
              >
                View Invoice
              </button>
              <button
                type="button"
                onClick={() => {
                  setCheckoutDone(null);
                  navigate('profile');
                }}
                className="px-4 py-2.5 rounded-full bg-primary text-on-primary text-sm font-semibold cursor-pointer"
              >
                Track Order
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
