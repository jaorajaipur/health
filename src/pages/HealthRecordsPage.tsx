import React, { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';
import type { FamilyMember, HealthRecord, RecordCategory } from '../types/app';

const CATEGORY_TABS: Array<{ id: RecordCategory; label: string }> = [
  { id: 'prescriptions', label: 'Prescriptions' },
  { id: 'lab-reports', label: 'Lab Reports' },
  { id: 'invoices', label: 'Invoices' },
];

const MEMBER_FILTERS: Array<'All' | FamilyMember> = ['All', 'Self', 'Parents'];

export function HealthRecordsPage() {
  const { records, addRecord, showToast } = useApp();

  const [category, setCategory] = useState<RecordCategory>('prescriptions');
  const [memberFilter, setMemberFilter] = useState<'All' | FamilyMember>('All');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewRecord, setPreviewRecord] = useState<HealthRecord | null>(null);
  const [shareRecord, setShareRecord] = useState<HealthRecord | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<RecordCategory>('prescriptions');
  const [newMember, setNewMember] = useState<FamilyMember>('Self');
  const [newProvider, setNewProvider] = useState('');
  const [newFileName, setNewFileName] = useState('');

  const filteredRecords = useMemo(
    () =>
      records.filter(
        (r) =>
          r.category === category && (memberFilter === 'All' || r.member === memberFilter)
      ),
    [records, category, memberFilter]
  );

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addRecord({
      title: newTitle.trim(),
      category: newCategory,
      member: newMember,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      size: '940 KB',
      provider: newProvider.trim() || 'Uploaded to ABDM Vault',
      accent: newCategory === 'lab-reports' ? 'secondary' : newCategory === 'invoices' ? 'tertiary' : 'primary',
      notes: newFileName ? `Source file: ${newFileName}` : 'Manually added encrypted document.',
      fileName: newFileName || undefined,
    });
    setCategory(newCategory);
    setMemberFilter('All');
    setNewTitle('');
    setNewProvider('');
    setNewFileName('');
    setUploadOpen(false);
    showToast('Document encrypted and saved to Vault', 'secondary');
  };

  const handleDownloadRecord = (rec: HealthRecord) => {
    const content = [
      'AROGYAPULSE ABDM HEALTH RECORD',
      '------------------------------',
      `Title: ${rec.title}`,
      `Category: ${rec.category}`,
      `Member: ${rec.member}`,
      `Date: ${rec.date}`,
      `Provider: ${rec.provider}`,
      rec.notes ? `Clinical Notes: ${rec.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rec.title.replace(/[^a-zA-Z0-9_-]/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${rec.title}`, 'primary');
  };

  const handleCopyShareLink = (rec: HealthRecord) => {
    const link = `https://abdm.arogyapulse.in/vault/${rec.id}`;
    navigator.clipboard?.writeText(link).catch(() => {});
    showToast('Encrypted share link copied', 'secondary');
    setShareRecord(null);
  };

  return (
    <div className="flex flex-col pb-36 lg:pb-12">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-surface/92 backdrop-blur-md border-b border-outline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-xl font-bold text-on-surface">
              Health Records Vault
            </h1>
            <p className="text-xs font-semibold text-secondary tabular-nums">
              ABDM Encrypted • {records.length} Files
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan hover:brightness-105 transition cursor-pointer"
            >
              <Icon name="add" size={18} />
              Upload Record
            </button>
            <span className="w-10 h-10 rounded-full bg-surface-container border border-secondary/60 flex items-center justify-center shrink-0">
              <Icon name="lock" size={20} className="text-secondary" />
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Segmented Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-surface-container border border-outline rounded-full p-1 sm:w-[400px]">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`py-2 px-2 rounded-full text-xs sm:text-sm font-semibold text-center transition cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-primary text-on-primary glow-cyan'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Family Member Filter Pills */}
          <div className="flex items-center gap-2">
            {MEMBER_FILTERS.map((m) => {
              const active = memberFilter === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMemberFilter(m)}
                  aria-pressed={active}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container border-outline-variant text-on-surface hover:border-primary'
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>

        {/* Document Cards */}
        {filteredRecords.length === 0 ? (
          <section className="bg-surface-container border border-outline rounded-2xl p-8 text-center flex flex-col items-center gap-3">
            <Icon name="folder_open" size={32} className="text-on-surface-variant" />
            <p className="text-sm text-on-surface-variant">
              No documents match this filter yet.
            </p>
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="px-4 py-2 rounded-full bg-primary text-on-primary text-sm font-semibold cursor-pointer"
            >
              Upload Record
            </button>
          </section>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredRecords.map((rec) => {
              const iconBox =
                rec.accent === 'secondary'
                  ? 'bg-secondary-container border-secondary/40 text-secondary'
                  : rec.accent === 'tertiary'
                    ? 'bg-tertiary-container border-tertiary/40 text-tertiary'
                    : 'bg-primary-container border-primary/40 text-primary';

              return (
                <article
                  key={rec.id}
                  className="bg-surface-container border border-outline hover:border-primary/70 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewRecord(rec)}
                    className="flex items-center gap-3.5 min-w-0 text-left flex-1 cursor-pointer"
                  >
                    <span
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${iconBox}`}
                    >
                      <Icon name="picture_as_pdf" size={24} />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-title text-base font-semibold text-on-surface truncate">
                        {rec.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-on-surface-variant truncate mt-0.5 tabular-nums">
                        {rec.member} • {rec.date} • {rec.size}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShareRecord(rec)}
                      aria-label={`Share ${rec.title}`}
                      className="w-10 h-10 rounded-full bg-surface-container-low border border-outline text-primary flex items-center justify-center hover:border-primary cursor-pointer transition-colors"
                    >
                      <Icon name="share" size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadRecord(rec)}
                      aria-label={`Download ${rec.title}`}
                      className="w-10 h-10 rounded-full bg-surface-container-low border border-outline text-primary flex items-center justify-center hover:border-primary cursor-pointer transition-colors"
                    >
                      <Icon name="download" size={18} />
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* Glowing Electric Cyan Floating Action Button (Mobile) */}
      <div className="lg:hidden fixed bottom-22 right-4 z-30">
        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong cursor-pointer"
        >
          <Icon name="add" size={20} />
          Upload Record
        </button>
      </div>

      {/* Upload Record Modal */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Encrypted Record"
        subtitle="Add prescriptions, lab reports, or GST invoices to your ABDM Vault."
      >
        <form onSubmit={handleUploadSubmit} className="flex flex-col gap-3.5">
          <label className="w-full rounded-xl border border-dashed border-primary bg-primary-container/25 p-4 flex flex-col items-center gap-1.5 text-center cursor-pointer hover:bg-primary-container/40">
            <Icon name="cloud_upload" size={24} className="text-primary" />
            <span className="text-sm font-semibold text-on-surface">
              {newFileName || 'Choose PDF or Image File (Optional)'}
            </span>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setNewFileName(file.name);
                  if (!newTitle) setNewTitle(file.name.replace(/\.[^/.]+$/, ''));
                }
              }}
              className="sr-only"
            />
          </label>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Document Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Lipid Profile — Dec 2026"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as RecordCategory)}
                className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="prescriptions">Prescriptions</option>
                <option value="lab-reports">Lab Reports</option>
                <option value="invoices">Invoices</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Family Member
              </label>
              <select
                value={newMember}
                onChange={(e) => setNewMember(e.target.value as FamilyMember)}
                className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="Self">Self</option>
                <option value="Parents">Parents</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Hospital / Lab / Doctor
            </label>
            <input
              type="text"
              placeholder="e.g. Fortis Escorts, Jaipur"
              value={newProvider}
              onChange={(e) => setNewProvider(e.target.value)}
              className="w-full rounded-xl bg-surface-container-low border border-outline px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="mt-1 w-full py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong cursor-pointer"
          >
            Encrypt &amp; Save to Vault
          </button>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewRecord)}
        onClose={() => setPreviewRecord(null)}
        title={previewRecord?.title ?? ''}
        subtitle={previewRecord ? `${previewRecord.provider} · ${previewRecord.date}` : ''}
      >
        {previewRecord && (
          <div className="flex flex-col gap-4">
            <div className="rounded-xl bg-surface-container-low border border-outline p-4 text-sm text-on-surface-variant leading-relaxed">
              <p className="text-xs font-semibold text-primary mb-1.5">
                Record Summary ({previewRecord.member})
              </p>
              <p>{previewRecord.notes || 'Encrypted clinical document stored safely in your ABDM Vault.'}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  const rec = previewRecord;
                  setPreviewRecord(null);
                  setShareRecord(rec);
                }}
                className="py-2.5 rounded-full bg-surface-container-low border border-primary text-primary text-sm font-semibold cursor-pointer"
              >
                Share Link
              </button>
              <button
                type="button"
                onClick={() => handleDownloadRecord(previewRecord)}
                className="py-2.5 rounded-full bg-primary text-on-primary text-sm font-semibold cursor-pointer"
              >
                Download Copy
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Share Modal */}
      <Modal
        open={Boolean(shareRecord)}
        onClose={() => setShareRecord(null)}
        title="Share Encrypted Record"
        subtitle="Creates a temporary 24-hour read-only ABDM consent link."
      >
        {shareRecord && (
          <div className="flex flex-col gap-4">
            <div className="rounded-xl bg-surface-container-low border border-outline px-3.5 py-3 font-mono text-xs text-primary break-all">
              https://abdm.arogyapulse.in/vault/{shareRecord.id}
            </div>
            <button
              type="button"
              onClick={() => handleCopyShareLink(shareRecord)}
              className="w-full py-3 rounded-full bg-primary text-on-primary text-sm font-semibold glow-cyan-strong flex items-center justify-center gap-2 cursor-pointer"
            >
              <Icon name="content_copy" size={18} />
              Copy Secure Link
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
