import React, { useState } from 'react';
import { CheckCircle2, Headphones, X } from 'lucide-react';

interface ExperienceModalProps {
  open: boolean;
  onClose: () => void;
}

export const ExperienceModal: React.FC<ExperienceModalProps> = ({ open, onClose }) => {
  const [edition, setEdition] = useState<'standard' | 'studio'>('standard');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Experience Sony WH-1000XM6"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-[#0A0A0C] p-7 shadow-[0_32px_90px_-16px_rgba(0,80,255,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-5 top-5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 text-white/60 transition-colors hover:border-white/25 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {!submitted ? (
          <div>
            <div className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[#00D6FF] uppercase">
              <Headphones className="h-3.5 w-3.5" />
              <span>Reserve Flagship Unit</span>
            </div>
            <h3 className="text-2xl font-semibold tracking-tight text-white/95">
              Experience Sony WH&#8209;1000XM6
            </h3>
            <p className="mt-2 text-sm text-white/60">
              Choose your configuration in Matte Obsidian Black for priority dispatch.
            </p>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => setEdition('standard')}
                className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                  edition === 'standard'
                    ? 'border-[#00D6FF]/60 bg-[#0050FF]/10'
                    : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-white/95">
                    WH&#8209;1000XM6 Flagship
                  </div>
                  <div className="mt-0.5 text-xs text-white/55">
                    Matte Obsidian · Molded Travel Case · USB-C &amp; 3.5mm
                  </div>
                </div>
                <span className="text-sm font-semibold text-white/95">$449.99</span>
              </button>

              <button
                type="button"
                onClick={() => setEdition('studio')}
                className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                  edition === 'studio'
                    ? 'border-[#00D6FF]/60 bg-[#0050FF]/10'
                    : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-white/95">
                    WH&#8209;1000XM6 + Balanced Reference DAC Bundle
                  </div>
                  <div className="mt-0.5 text-xs text-white/55">
                    Includes Sony Signature USB-C Hi-Res Cable &amp; 3-Year Care
                  </div>
                </div>
                <span className="text-sm font-semibold text-white/95">$529.99</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="cta-primary-pill mt-6 w-full cursor-pointer rounded-full py-3.5 text-sm font-semibold text-white"
            >
              Confirm Priority Reservation
            </button>
          </div>
        ) : (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0050FF]/20 text-[#00D6FF]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-2xl font-semibold tracking-tight text-white/95">
              Reservation Confirmed
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-white/60">
              Your {edition === 'studio' ? 'WH‑1000XM6 Reference DAC Bundle' : 'WH‑1000XM6 Flagship'}{' '}
              in Matte Obsidian Black is reserved with complimentary express delivery.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="cta-gradient-border mt-6 cursor-pointer rounded-full px-6 py-2.5 text-xs font-semibold text-white"
            >
              Return to Showcase
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
