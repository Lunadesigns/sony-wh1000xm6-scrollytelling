import React, { useState } from 'react';
import {
  Check,
  Cpu,
  Headphones,
  Radio,
  ShieldCheck,
  Sparkles,
  Volume2,
  Waves,
} from 'lucide-react';
import { ANC_ENVIRONMENTS, FULL_SPECS, TECH_PILLARS } from '../data/headphones';

interface EditorialSectionsProps {
  onExperienceClick: () => void;
}

const PILLAR_ICONS = [Cpu, Waves, Sparkles, Headphones];

export const EditorialSections: React.FC<EditorialSectionsProps> = ({
  onExperienceClick,
}) => {
  const [selectedEnvId, setSelectedEnvId] = useState(ANC_ENVIRONMENTS[0].id);
  const [ancEnabled, setAncEnabled] = useState(true);
  const [reserved, setReserved] = useState(false);

  const activeEnv =
    ANC_ENVIRONMENTS.find((env) => env.id === selectedEnvId) ?? ANC_ENVIRONMENTS[0];

  return (
    <div className="relative bg-[#050505]">
      {/* ============================================================
          TECHNOLOGY ARCHITECTURE SECTION (#technology)
         ============================================================ */}
      <section
        id="technology"
        className="relative border-t border-white/[0.06] bg-[#0A0A0C] py-24 sm:py-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(0, 80, 255, 0.08) 0%, transparent 70%)',
          }}
        />
        <div className="relative mx-auto max-w-[1200px] px-6 sm:px-8">
          <div className="max-w-2xl">
            <div className="mb-3 flex items-center gap-3">
              <span className="h-[2px] w-7 accent-rule" />
              <span className="text-[11px] font-semibold tracking-[0.22em] text-[#00D6FF] uppercase">
                Engineering &amp; Silicon
              </span>
            </div>
            <h2 className="text-3xl font-semibold tracking-[-0.035em] text-white/95 sm:text-5xl sm:leading-[1.08]">
              Every micron tuned for pure acoustic immersion.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/60">
              From custom carbon-fiber transducers to real-time neural audio upscaling, WH&#8209;1000XM6
              unifies precision mechanical acoustics with Sony’s next-generation audio processors.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-2">
            {TECH_PILLARS.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              return (
                <article
                  key={pillar.tag}
                  className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#050505]/90 p-7 transition-all duration-500 hover:border-[#00D6FF]/30 hover:bg-[#070910]"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#0050FF]/10 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold tracking-[0.18em] text-white/45 uppercase">
                      {pillar.tag}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[#00D6FF] transition-colors group-hover:border-[#00D6FF]/40">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-white/95 sm:text-2xl">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/60">
                    {pillar.description}
                  </p>
                  <div className="mt-6 inline-flex items-center gap-2 border-t border-white/[0.06] pt-4 text-xs font-medium text-[#00D6FF]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0050FF]" />
                    <span>{pillar.metric}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          ADAPTIVE NOISE CANCELLING INTERACTIVE LAB (#noise-cancelling)
         ============================================================ */}
      <section
        id="noise-cancelling"
        className="relative border-t border-white/[0.06] bg-studio-radial py-24 sm:py-32"
      >
        <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="mb-3 flex items-center gap-3">
                <span className="h-[2px] w-7 accent-rule" />
                <span className="text-[11px] font-semibold tracking-[0.22em] text-[#00D6FF] uppercase">
                  Adaptive ANC Telemetry
                </span>
              </div>
              <h2 className="text-3xl font-semibold tracking-[-0.035em] text-white/95 sm:text-4xl sm:leading-[1.1]">
                Hear how silence adapts in real time.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/60 sm:text-base">
                Select an acoustic environment to preview how the 12-microphone array and QN3e
                processor neutralize ambient noise across frequency bands.
              </p>

              {/* Environment selector pills */}
              <div className="mt-8 flex flex-wrap gap-2.5">
                {ANC_ENVIRONMENTS.map((env) => {
                  const active = env.id === activeEnv.id;
                  return (
                    <button
                      key={env.id}
                      type="button"
                      onClick={() => setSelectedEnvId(env.id)}
                      className={`cursor-pointer rounded-full px-4 py-2 text-xs font-medium tracking-tight transition-all duration-300 ${
                        active
                          ? 'bg-gradient-to-r from-[#0050FF] to-[#0099FF] text-white shadow-[0_0_24px_-4px_rgba(0,120,255,0.65)]'
                          : 'border border-white/10 bg-white/[0.03] text-white/65 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {env.label}
                    </button>
                  );
                })}
              </div>

              <p className="mt-6 text-sm leading-relaxed text-white/60">
                {activeEnv.summary}
              </p>
            </div>

            {/* Telemetry Card */}
            <div className="lg:col-span-7">
              <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0A0A0C]/90 p-6 sm:p-8 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.9)]">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0050FF]/15 text-[#00D6FF]">
                      <Radio className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs font-medium tracking-[0.14em] text-white/45 uppercase">
                        Environment Profile
                      </div>
                      <div className="text-base font-semibold text-white/95">
                        {activeEnv.label} · {activeEnv.activeMics}
                      </div>
                    </div>
                  </div>

                  {/* ANC Toggle */}
                  <button
                    type="button"
                    onClick={() => setAncEnabled((v) => !v)}
                    className={`flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                      ancEnabled
                        ? 'border-[#00D6FF]/40 bg-[#0050FF]/20 text-[#00D6FF]'
                        : 'border-white/15 bg-white/[0.04] text-white/60'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{ancEnabled ? 'Adaptive ANC: Active' : 'Ambient Pass-Through'}</span>
                  </button>
                </div>

                {/* Spectrum Visualizer */}
                <div className="mt-7">
                  <div className="mb-3 flex items-center justify-between text-[11px] tracking-[0.12em] text-white/45 uppercase">
                    <span>20 Hz Sub-Bass</span>
                    <span>Acoustic Attenuation Curve</span>
                    <span>16 kHz Air</span>
                  </div>
                  <div className="flex h-36 items-end gap-2 sm:gap-3 rounded-2xl border border-white/[0.05] bg-[#050505] px-4 py-4">
                    {activeEnv.spectrum.map((rawLevel, idx) => {
                      const heightPct = ancEnabled
                        ? Math.max(8, Math.round(rawLevel * 0.24))
                        : rawLevel;
                      return (
                        <div
                          key={idx}
                          className="flex flex-1 flex-col items-center justify-end h-full gap-1.5"
                        >
                          <div className="relative flex h-full w-full items-end overflow-hidden rounded-md bg-white/[0.03]">
                            <div
                              style={{ height: `${heightPct}%` }}
                              className={`w-full rounded-md transition-all duration-500 ease-out ${
                                ancEnabled
                                  ? 'bg-gradient-to-t from-[#0050FF] to-[#00D6FF] shadow-[0_0_16px_rgba(0,214,255,0.35)]'
                                  : 'bg-white/25'
                              }`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Metrics Row */}
                <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/[0.07] pt-5">
                  <div>
                    <div className="text-[11px] text-white/45 uppercase tracking-wider">
                      Attenuation
                    </div>
                    <div className="mt-1 text-xl font-semibold tracking-tight text-[#00D6FF]">
                      {ancEnabled ? activeEnv.dbReduction : '0 dB'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-white/45 uppercase tracking-wider">
                      External Field
                    </div>
                    <div className="mt-1 text-sm font-medium text-white/80">
                      {activeEnv.ambientDb}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-white/45 uppercase tracking-wider">
                      Ear-Canal Floor
                    </div>
                    <div className="mt-1 text-sm font-medium text-white/95">
                      {ancEnabled ? activeEnv.residualDb : activeEnv.ambientDb}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          TECHNICAL SPECIFICATIONS (#specs)
         ============================================================ */}
      <section
        id="specs"
        className="relative border-t border-white/[0.06] bg-[#0A0A0C] py-24 sm:py-32"
      >
        <div className="mx-auto max-w-[1000px] px-6 sm:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span className="h-[2px] w-7 accent-rule" />
                <span className="text-[11px] font-semibold tracking-[0.22em] text-[#00D6FF] uppercase">
                  Technical Specifications
                </span>
              </div>
              <h2 className="text-3xl font-semibold tracking-[-0.035em] text-white/95 sm:text-4xl">
                WH&#8209;1000XM6 Specifications
              </h2>
            </div>
            <span className="text-xs font-medium tracking-[0.14em] text-white/45 uppercase">
              Model YY2984 · Matte Obsidian
            </span>
          </div>

          <dl className="divide-y divide-white/[0.07]">
            {FULL_SPECS.map((spec) => (
              <div
                key={spec.label}
                className="grid gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
              >
                <dt className="text-xs font-medium tracking-[0.06em] text-white/50 uppercase sm:col-span-4">
                  {spec.label}
                </dt>
                <dd className="text-sm font-normal text-white/90 sm:col-span-8 sm:text-[15px]">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ============================================================
          BUY / FLAGSHIP RESERVE (#buy)
         ============================================================ */}
      <section
        id="buy"
        className="relative border-t border-white/[0.06] bg-studio-radial py-24 sm:py-32"
      >
        <div className="mx-auto max-w-[960px] px-6 text-center sm:px-8">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1 text-[11px] font-medium tracking-[0.2em] text-[#00D6FF] uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Flagship Edition · Now Available</span>
          </div>
          <h2 className="mt-5 text-4xl font-semibold tracking-[-0.04em] text-white/95 sm:text-5xl">
            Sony WH&#8209;1000XM6
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">
            Matte Obsidian Black. Includes molded acoustic travel case, braided USB-C cable, and
            gold-plated 3.5 mm studio reference cord.
          </p>

          <div className="mx-auto mt-10 max-w-md rounded-3xl border border-white/[0.08] bg-[#0A0A0C]/90 p-7 text-left shadow-[0_24px_80px_-20px_rgba(0,80,255,0.2)]">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-xs font-medium tracking-[0.14em] text-white/45 uppercase">
                  Finish
                </div>
                <div className="mt-1 flex items-center gap-2 text-sm font-medium text-white/90">
                  <span className="h-3.5 w-3.5 rounded-full border border-white/25 bg-[#111114]" />
                  <span>Matte Obsidian Black</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-white/45">MSRP</div>
                <div className="text-2xl font-semibold tracking-tight text-white/95">
                  $449<span className="text-sm font-normal text-white/50">.99</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setReserved(true);
                  onExperienceClick();
                }}
                className="cta-primary-pill flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold text-white"
              >
                {reserved ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Experience Session Opened</span>
                  </>
                ) : (
                  <span>Experience WH&#8209;1000XM6</span>
                )}
              </button>
              <p className="text-center text-[11px] text-white/45">
                Complimentary express courier &amp; 30-day studio listening trial.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Corporate Footer */}
      <footer className="border-t border-white/[0.06] bg-[#050505] py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-6 text-xs text-white/40 sm:flex-row sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="font-semibold tracking-[0.16em] text-white/75 uppercase">SONY</span>
            <span className="text-white/20">|</span>
            <span>WH&#8209;1000XM6 Flagship Wireless Noise Cancelling</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#overview" className="transition-colors hover:text-white/80">
              Overview
            </a>
            <a href="#technology" className="transition-colors hover:text-white/80">
              Technology
            </a>
            <a href="#specs" className="transition-colors hover:text-white/80">
              Specs
            </a>
          </div>
        </div>
        <p className="mx-auto mt-6 max-w-[1200px] px-6 text-center text-[11px] text-white/30 sm:px-8 sm:text-left">
          Concept experience created for portfolio purposes. Not affiliated with Sony.
        </p>
      </footer>
    </div>
  );
};
