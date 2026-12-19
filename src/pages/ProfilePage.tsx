import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';

export function ProfilePage() {
  const { profile, updateProfile, bookings, records, claims, navigate, showToast } = useApp();

  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(profile.address);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name: name.trim(), phone: phone.trim(), address: address.trim() });
    setEditOpen(false);
    showToast('Profile details updated', 'secondary');
  };

  return (
    <div className="flex flex-col pb-28 lg:pb-12">
      <header className="sticky top-0 z-30 bg-surface/92 backdrop-blur-md border-b border-outline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-xl font-bold text-on-surface">
              Profile &amp; Care Orders
            </h1>
            <p className="text-xs font-semibold text-primary">
              ABHA ID: <span className="font-mono tabular-nums">{profile.abhaId}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setName(profile.name);
              setPhone(profile.phone);
              setAddress(profile.address);
              setEditOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-container border border-primary text-primary text-xs font-semibold hover:bg-primary-container cursor-pointer whitespace-nowrap"
          >
            <Icon name="edit" size={15} />
            Edit
          </button>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 flex flex-col gap-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Profile Summary Card */}
          <section className="lg:col-span-5 bg-surface-container border border-outline rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary-container border border-primary flex items-center justify-center shrink-0 glow-cyan">
                <span className="font-headline text-2xl font-bold text-primary">
                  {profile.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </span>
              </div>
              <div className="min-w-0">
                <h2 className="font-headline text-xl font-bold text-on-surface truncate">
                  {profile.name}
                </h2>
                <p className="text-sm text-on-surface-variant">
                  {profile.age} yrs • Blood Group {profile.bloodGroup}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => navigate('records')}
                className="rounded-xl bg-surface-container-low border border-outline p-3 text-center hover:border-primary cursor-pointer"
              >
                <span className="font-headline text-xl font-bold text-primary tabular-nums block">
                  {records.length}
                </span>
                <span className="text-xs text-on-surface-variant">Records</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('insurance')}
                className="rounded-xl bg-surface-container-low border border-outline p-3 text-center hover:border-secondary cursor-pointer"
              >
                <span className="font-headline text-xl font-bold text-secondary tabular-nums block">
                  {claims.length}
                </span>
                <span className="text-xs text-on-surface-variant">Claims</span>
              </button>
              <div className="rounded-xl bg-surface-container-low border border-outline p-3 text-center">
                <span className="font-headline text-xl font-bold text-on-surface tabular-nums block">
                  {bookings.length}
                </span>
                <span className="text-xs text-on-surface-variant">Orders</span>
              </div>
            </div>

            <div className="pt-3 border-t border-outline space-y-2 text-sm">
              <div>
                <span className="text-xs text-on-surface-variant block">Mobile</span>
                <span className="font-semibold text-on-surface tabular-nums">{profile.phone}</span>
              </div>
              <div>
                <span className="text-xs text-on-surface-variant block">Delivery Address</span>
                <span className="text-on-surface">{profile.address}</span>
              </div>
            </div>
          </section>

          {/* Active Bookings & Orders */}
          <section className="lg:col-span-7 flex flex-col gap-3.5">
            <h3 className="font-headline text-lg font-bold text-on-surface">
              Recent Bookings &amp; Orders
            </h3>

            {bookings.map((bk) => (
              <article
                key={bk.id}
                className="bg-surface-container border border-outline rounded-2xl p-4 sm:p-5 flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-primary">
                      {bk.type} · {bk.status}
                    </span>
                    <h4 className="font-title text-base font-semibold text-on-surface mt-0.5">
                      {bk.title}
                    </h4>
                  </div>
                  <span className="font-headline text-base font-bold text-on-surface tabular-nums shrink-0">
                    ₹{bk.amount.toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-sm text-on-surface-variant">{bk.details}</p>
                <p className="text-xs text-on-surface-variant tabular-nums pt-1 border-t border-outline">
                  {bk.date}
                  {bk.slot ? ` • ${bk.slot}` : ''}
                </p>
              </article>
            ))}
          </section>
        </div>
      </main>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Profile & Address"
      >
        <form onSubmit={handleSaveProfile} className="flex flex-col gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Delivery Address
            </label>
            <textarea
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none resize-none"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong cursor-pointer"
          >
            Save Changes
          </button>
        </form>
      </Modal>
    </div>
  );
}
