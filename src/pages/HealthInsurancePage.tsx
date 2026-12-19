import React, { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';
import { INSURANCE_PLANS, NETWORK_HOSPITALS } from '../data/catalog';

export function HealthInsurancePage() {
  const { claims, addClaim, profile, updateProfile, opdWalletBalance, showToast } = useApp();

  const [ecardOpen, setEcardOpen] = useState(false);
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [hospitalsOpen, setHospitalsOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [abhaOpen, setAbhaOpen] = useState(false);
  const [hospitalQuery, setHospitalQuery] = useState('');

  const [claimCategory, setClaimCategory] = useState('OPD Diagnostics');
  const [claimAmount, setClaimAmount] = useState('');
  const [claimHospital, setClaimHospital] = useState('Fortis Escorts Hospital');
  const [abhaInput, setAbhaInput] = useState(profile.abhaId);

  const filteredHospitals = useMemo(() => {
    const q = hospitalQuery.trim().toLowerCase();
    if (!q) return NETWORK_HOSPITALS;
    return NETWORK_HOSPITALS.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.area.toLowerCase().includes(q) ||
        h.specialties.toLowerCase().includes(q)
    );
  }, [hospitalQuery]);

  const handleSubmitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(claimAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      showToast('Enter a valid claim amount', 'warning');
      return;
    }
    const created = addClaim({
      title: `${claimCategory} — ${claimHospital}`,
      category: claimCategory,
      amount: numericAmount,
    });
    setClaimAmount('');
    setClaimModalOpen(false);
    showToast(`Claim #${created.id} submitted for review`, 'secondary');
  };

  const handleSaveAbha = (e: React.FormEvent) => {
    e.preventDefault();
    if (!abhaInput.trim()) return;
    updateProfile({ abhaId: abhaInput.trim(), abhaLinked: true });
    setAbhaOpen(false);
    showToast('ABHA Health ID linked to policy', 'secondary');
  };

  const handleDownloadEcard = () => {
    const text = [
      'AROGYAPULSE HEALTH INSURANCE E-CARD',
      '-----------------------------------',
      'Insurer: Star Health Optima Restore',
      'Policy No: POL-IND-884920-26',
      `Policyholder: ${profile.name}`,
      `ABHA ID: ${profile.abhaId}`,
      'Sum Insured Available: ₹8,40,000 / ₹10,00,000',
      'Renewal Date: 14 Mar 2027',
      'Cashless Desk: 1800-425-2255',
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ArogyaPulse-ECard-POL-IND-884920-26.txt';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Digital E-Card downloaded', 'secondary');
  };

  return (
    <div className="flex flex-col pb-28 lg:pb-12">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-surface/92 backdrop-blur-md border-b border-outline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-xl font-bold text-on-surface">
              Insurance &amp; Cashless
            </h1>
            <p className="text-xs font-semibold text-primary">Family Floater • Active</p>
          </div>
          <button
            type="button"
            onClick={() => setAbhaOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-container border border-primary text-primary text-xs font-semibold hover:bg-primary-container transition cursor-pointer whitespace-nowrap"
          >
            <Icon name="link" size={16} />
            {profile.abhaLinked ? 'ABHA Linked' : 'Link ABHA'}
          </button>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 flex flex-col gap-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Digital Wallet Card + Quick Action Grid */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Futuristic Digital Wallet "My Active Policy" Card */}
            <section className="rounded-2xl p-[3px] bg-gradient-to-br from-primary via-tertiary to-primary glow-cyan">
              <div className="bg-surface-container rounded-[13px] p-5 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold text-primary">My Active Policy</span>
                    <h2 className="font-headline text-xl font-bold text-on-surface mt-0.5">
                      Star Health Optima Restore
                    </h2>
                    <p className="font-mono text-sm font-semibold text-on-surface-variant tabular-nums mt-0.5">
                      POL-IND-884920-26
                    </p>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary-container border border-secondary text-on-secondary-container text-xs font-semibold shrink-0">
                    Cashless
                  </span>
                </div>

                {/* Glowing Sum Insured Balance Bar */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm text-on-surface-variant">Sum Insured Available</span>
                    <span className="font-headline text-base sm:text-lg font-bold text-primary tabular-nums">
                      ₹8,40,000{' '}
                      <span className="text-sm font-normal text-on-surface-variant">/ ₹10L</span>
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-surface-container-low overflow-hidden border border-outline">
                    <div
                      className="h-full rounded-full bg-primary glow-cyan"
                      style={{ width: '84%' }}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-outline flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <span className="block text-xs font-semibold text-on-surface-variant">
                      Renewal Date
                    </span>
                    <span className="text-sm font-semibold text-on-surface tabular-nums">
                      14 Mar 2027
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEcardOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan hover:brightness-105 transition cursor-pointer whitespace-nowrap"
                  >
                    <Icon name="download" size={18} />
                    Download E-Card
                  </button>
                </div>
              </div>
            </section>

            {/* 2x2 Quick Action Grid */}
            <section className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => setClaimModalOpen(true)}
                className="bg-surface-container border border-outline hover:border-primary rounded-2xl p-4 flex items-center gap-3 text-left transition cursor-pointer"
              >
                <span className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center shrink-0">
                  <Icon name="receipt_long" size={22} className="text-primary" />
                </span>
                <span className="font-title text-sm sm:text-base font-semibold text-on-surface">
                  File a Claim
                </span>
              </button>

              <button
                type="button"
                onClick={() => setWalletOpen(true)}
                className="bg-surface-container border border-outline hover:border-secondary rounded-2xl p-4 flex items-center gap-3 text-left transition cursor-pointer"
              >
                <span className="w-10 h-10 rounded-lg bg-secondary-container flex items-center justify-center shrink-0">
                  <Icon name="account_balance_wallet" size={22} className="text-secondary" />
                </span>
                <span className="font-title text-sm sm:text-base font-semibold text-on-surface">
                  OPD Wallet
                </span>
              </button>

              <button
                type="button"
                onClick={() => setHospitalsOpen(true)}
                className="bg-surface-container border border-outline hover:border-primary rounded-2xl p-4 flex items-center gap-3 text-left transition cursor-pointer"
              >
                <span className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center shrink-0">
                  <Icon name="local_hospital" size={22} className="text-primary" />
                </span>
                <span className="font-title text-sm sm:text-base font-semibold text-on-surface">
                  Network Hospitals
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="bg-surface-container border border-outline hover:border-tertiary rounded-2xl p-4 flex items-center gap-3 text-left transition cursor-pointer"
              >
                <span className="w-10 h-10 rounded-lg bg-tertiary-container flex items-center justify-center shrink-0">
                  <Icon name="compare_arrows" size={22} className="text-tertiary" />
                </span>
                <span className="font-title text-sm sm:text-base font-semibold text-on-surface">
                  Compare Plans
                </span>
              </button>
            </section>
          </div>

          {/* Right Column: Active Claims + Link ABHA Button */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h3 className="font-headline text-lg font-bold text-on-surface">
              Active Claims ({claims.length})
            </h3>

            {claims.map((claim) => (
              <section
                key={claim.id}
                className="bg-surface-container border border-outline rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-title text-base font-semibold text-on-surface">
                      Active Claim #{claim.id}
                    </h4>
                    <p className="text-sm text-on-surface-variant">
                      {claim.category} • ₹{claim.amount.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-primary whitespace-nowrap">
                    {claim.status}
                  </span>
                </div>

                {/* Stepper */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="flex flex-col gap-1.5">
                    <div
                      className={`h-1.5 rounded-full ${
                        claim.step >= 1 ? 'bg-secondary glow-green' : 'bg-surface-container-high'
                      }`}
                    />
                    <span
                      className={`text-xs font-semibold ${
                        claim.step >= 1 ? 'text-secondary' : 'text-on-surface-variant'
                      }`}
                    >
                      Submitted
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div
                      className={`h-1.5 rounded-full ${
                        claim.step >= 2 ? 'bg-primary glow-cyan' : 'bg-surface-container-high'
                      }`}
                    />
                    <span
                      className={`text-xs font-semibold ${
                        claim.step >= 2 ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      Under Review
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div
                      className={`h-1.5 rounded-full ${
                        claim.step >= 3 ? 'bg-secondary glow-green' : 'bg-surface-container-high'
                      }`}
                    />
                    <span
                      className={`text-xs font-semibold ${
                        claim.step >= 3 ? 'text-secondary' : 'text-on-surface-variant'
                      }`}
                    >
                      Approved
                    </span>
                  </div>
                </div>
              </section>
            ))}

            {/* Link ABHA / Family Policy Button */}
            <button
              type="button"
              onClick={() => setAbhaOpen(true)}
              className="w-full py-3.5 px-4 rounded-full bg-surface-container border border-primary text-primary text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary-container transition cursor-pointer"
            >
              <Icon name="family_restroom" size={20} />
              Link ABHA / Family Policy
            </button>
          </div>
        </div>
      </main>

      {/* Digital E-Card Modal */}
      <Modal
        open={ecardOpen}
        onClose={() => setEcardOpen(false)}
        title="Cashless Insurance E-Card"
        subtitle="Present at any network hospital admission desk"
      >
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-gradient-to-br from-surface-container-high via-surface-container to-surface-deep border border-primary p-5 flex flex-col gap-3 glow-cyan">
            <div className="flex items-center justify-between">
              <span className="font-headline font-bold text-primary text-lg">ArogyaPulse</span>
              <span className="text-xs font-semibold text-secondary">Cashless Active</span>
            </div>
            <div>
              <p className="text-xs text-on-surface-variant">Policyholder</p>
              <p className="font-headline text-lg font-bold text-on-surface">{profile.name}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-on-surface-variant block">Policy No</span>
                <span className="font-mono font-semibold text-on-surface tabular-nums">
                  POL-IND-884920-26
                </span>
              </div>
              <div>
                <span className="text-on-surface-variant block">ABHA Health ID</span>
                <span className="font-mono font-semibold text-primary tabular-nums">
                  {profile.abhaId}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadEcard}
            className="w-full py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong flex items-center justify-center gap-2 cursor-pointer"
          >
            <Icon name="download" size={18} />
            Save E-Card Copy
          </button>
        </div>
      </Modal>

      {/* File a Claim Modal */}
      <Modal
        open={claimModalOpen}
        onClose={() => setClaimModalOpen(false)}
        title="File a Reimbursement Claim"
        subtitle="OPD & hospitalization claims are reviewed within 24 hours."
      >
        <form onSubmit={handleSubmitClaim} className="flex flex-col gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Claim Category
            </label>
            <select
              value={claimCategory}
              onChange={(e) => setClaimCategory(e.target.value)}
              className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="OPD Diagnostics">OPD Diagnostics</option>
              <option value="Pharmacy Bills">Pharmacy Bills</option>
              <option value="Doctor Consultation">Doctor Consultation</option>
              <option value="Hospitalization">Hospitalization</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Hospital / Provider Name
            </label>
            <input
              type="text"
              required
              value={claimHospital}
              onChange={(e) => setClaimHospital(e.target.value)}
              className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Claim Amount (₹)
            </label>
            <input
              type="number"
              min={1}
              required
              placeholder="e.g. 2450"
              value={claimAmount}
              onChange={(e) => setClaimAmount(e.target.value)}
              className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="mt-1 w-full py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong cursor-pointer"
          >
            Submit Claim Request
          </button>
        </form>
      </Modal>

      {/* OPD Wallet Modal */}
      <Modal
        open={walletOpen}
        onClose={() => setWalletOpen(false)}
        title="OPD Cashless Wallet"
        subtitle="Annual allowance for doctor consults, labs, and medicines."
      >
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-secondary-container/40 border border-secondary p-4">
            <span className="text-xs font-semibold text-secondary">Available OPD Balance</span>
            <p className="font-headline text-3xl font-bold text-on-surface tabular-nums mt-1">
              ₹{opdWalletBalance.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-on-surface-variant mt-1">Valid through 14 Mar 2027</p>
          </div>
          <ul className="divide-y divide-outline text-sm">
            <li className="py-2.5 flex justify-between">
              <span className="text-on-surface">NABL HbA1c &amp; Lipid Panel</span>
              <span className="text-on-surface-variant tabular-nums">−₹799</span>
            </li>
            <li className="py-2.5 flex justify-between">
              <span className="text-on-surface">Cardiology Follow-up Consult</span>
              <span className="text-on-surface-variant tabular-nums">−₹1,200</span>
            </li>
          </ul>
        </div>
      </Modal>

      {/* Network Hospitals Modal */}
      <Modal
        open={hospitalsOpen}
        onClose={() => setHospitalsOpen(false)}
        title="Cashless Network Hospitals"
        subtitle="Jaipur empanelled hospitals accepting Star Health Optima Restore"
      >
        <div className="flex flex-col gap-3">
          <input
            type="search"
            value={hospitalQuery}
            onChange={(e) => setHospitalQuery(e.target.value)}
            placeholder="Filter by hospital name or specialty..."
            className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
          />
          {filteredHospitals.map((h) => (
            <div
              key={h.id}
              className="p-3.5 rounded-xl bg-surface-container-low border border-outline flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-on-surface">{h.name}</p>
                <p className="text-xs text-on-surface-variant mt-0.5">{h.area}</p>
                <p className="text-xs text-primary mt-1">{h.specialties}</p>
              </div>
              <span className="text-xs font-semibold text-secondary tabular-nums whitespace-nowrap">
                {h.distance}
              </span>
            </div>
          ))}
        </div>
      </Modal>

      {/* Compare Plans Modal */}
      <Modal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Compare Family Floater Plans"
        subtitle="Upgrade or port at renewal with continuity benefit"
      >
        <div className="flex flex-col gap-3">
          {INSURANCE_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`p-4 rounded-xl border ${
                plan.current
                  ? 'bg-primary-container/35 border-primary'
                  : 'bg-surface-container-low border-outline'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-headline text-base font-bold text-on-surface">{plan.name}</h4>
                  <p className="text-xs text-primary font-semibold">{plan.sumInsured}</p>
                </div>
                <span className="text-sm font-bold text-on-surface tabular-nums whitespace-nowrap">
                  {plan.premium}
                </span>
              </div>
              <ul className="mt-2.5 space-y-1 text-xs text-on-surface-variant list-disc pl-4">
                {plan.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              {plan.current && (
                <p className="text-xs font-semibold text-secondary mt-2">Current Active Plan</p>
              )}
            </div>
          ))}
        </div>
      </Modal>

      {/* Link ABHA Modal */}
      <Modal
        open={abhaOpen}
        onClose={() => setAbhaOpen(false)}
        title="Link ABHA / Family Policy"
        subtitle="Connect your Ayushman Bharat Health Account for instant cashless claims."
      >
        <form onSubmit={handleSaveAbha} className="flex flex-col gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              14-Digit ABHA Number
            </label>
            <input
              type="text"
              required
              value={abhaInput}
              onChange={(e) => setAbhaInput(e.target.value)}
              placeholder="XX-XXXX-XXXX-XXXX"
              className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 font-mono text-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong cursor-pointer"
          >
            Save &amp; Sync ABHA ID
          </button>
        </form>
      </Modal>
    </div>
  );
}
