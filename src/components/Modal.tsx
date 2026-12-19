import React, { useEffect } from 'react';
import { Icon } from './Icon';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-lg',
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#040E28]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[90vh] flex flex-col bg-surface-container border border-outline-variant rounded-t-2xl sm:rounded-xl shadow-[0_16px_48px_rgba(0,0,0,0.65)] overflow-hidden`}
      >
        <div className="sm:hidden w-10 h-1 rounded-full bg-outline-variant/80 mx-auto mt-2.5 shrink-0" />
        <header className="px-5 py-4 border-b border-outline flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 className="font-headline text-xl font-bold text-on-surface leading-snug">{title}</h2>
            {subtitle && <p className="text-sm text-on-surface-variant mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 rounded-full bg-surface-container-low border border-outline text-on-surface-variant hover:text-primary hover:border-primary flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <Icon name="close" size={20} />
          </button>
        </header>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
