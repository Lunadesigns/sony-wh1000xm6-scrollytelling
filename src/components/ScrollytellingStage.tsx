import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Sparkles } from 'lucide-react';
import { FRAME_URLS, TOTAL_FRAMES, scrollProgressToFrameIndex } from '../data/headphones';

interface ScrollytellingStageProps {
  onExperienceClick: () => void;
  onSeeSpecsClick: () => void;
}

/** Smooth bell-curve opacity helper for scroll-linked editorial chapters */
function chapterOpacity(
  progress: number,
  fadeInStart: number,
  fadeInEnd: number,
  fadeOutStart: number,
  fadeOutEnd: number
): number {
  if (progress < fadeInStart || progress > fadeOutEnd) return 0;
  if (progress < fadeInEnd) {
    return (progress - fadeInStart) / (fadeInEnd - fadeInStart);
  }
  if (progress > fadeOutStart) {
    return 1 - (progress - fadeOutStart) / (fadeOutEnd - fadeOutStart);
  }
  return 1;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Computes subtle camera pan (normalized to viewport width/height) and scale
 * so each editorial text block sits in clean dark space without colliding with the headphones.
 */
function getCameraPose(progress: number, isDesktop: boolean) {
  const wHero = 1 - smoothstep(0.09, 0.19, progress);
  const wCh2 = smoothstep(0.11, 0.2, progress) * (1 - smoothstep(0.35, 0.43, progress));
  const wCh3 = smoothstep(0.36, 0.45, progress) * (1 - smoothstep(0.6, 0.69, progress));
  const wCh4 = smoothstep(0.62, 0.72, progress) * (1 - smoothstep(0.81, 0.9, progress));
  const wLock = smoothstep(0.83, 0.93, progress);

  const totalW = wHero + wCh2 + wCh3 + wCh4 + wLock || 1;

  if (!isDesktop) {
    // On narrow mobile screens, glide the headphones slightly upward during Beats 01-03
    // so bottom-anchored copy cards never cover the product, while leaving Hero & Final CTA untouched.
    const wMid = Math.min(1, wCh2 + wCh3 + wCh4);
    const mobileY = (0.02 * (wHero + wLock) + -0.18 * wMid) / Math.max(1, wHero + wMid + wLock);
    return { offsetXRatio: 0, offsetYRatio: mobileY, scale: 0.88 };
  }

  // Beat transitions (desktop):
  // 0.00-0.14: Hero centered, shifted slightly down so hero headline clears the headband
  // 0.15-0.40: Section 01 shifted clearly right (+0.21) for left-aligned Architecture copy
  // 0.40-0.65: Section 02 shifted clearly left (-0.22) for right-aligned Noise Cancelling copy
  // 0.65-0.85: Section 03 unchanged (+0.15, scale 0.86)
  // 0.85-1.00: Final CTA centered, shifted ~6% further upward (-0.145) & slightly smaller (0.73)
  const offsetXRatio = (wCh2 * 0.21 + wCh3 * -0.22 + wCh4 * 0.15) / Math.max(1, totalW);
  const offsetYRatio = (wHero * 0.055 + wLock * -0.145) / Math.max(1, totalW);
  const rawScale =
   (0.86 * wHero + 0.74 * wCh2 + 0.74 * wCh3 + 0.86 * wCh4 + 0.73 * wLock) / totalW;
  const clampedScale = Math.max(0.7, Math.min(0.88, rawScale));

  return { offsetXRatio, offsetYRatio, scale: clampedScale };
}

const CHAPTER_MARKERS = [
  { label: '01', name: 'Hero', targetProgress: 0.03 },
  { label: '02', name: 'Architecture', targetProgress: 0.28 },
  { label: '03', name: 'Noise Cancelling', targetProgress: 0.53 },
  { label: '04', name: 'Acoustics', targetProgress: 0.76 },
  { label: '05', name: 'Lock-In', targetProgress: 0.98 },
];

export const ScrollytellingStage: React.FC<ScrollytellingStageProps> = ({
  onExperienceClick,
  onSeeSpecsClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>(new Array(TOTAL_FRAMES).fill(null));
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const lastRenderKeyRef = useRef('');

  const [progress, setProgress] = useState(0);
  const [heroReady, setHeroReady] = useState(false);
  const [loadedCount, setLoadedCount] = useState(0);

  // Preload all 120 frames with Frame 001 prioritized for immediate first paint
  useEffect(() => {
    let cancelled = false;

    const loadFrame = (index: number) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = FRAME_URLS[index];
        img.onload = () => {
          if (cancelled) return;
          imagesRef.current[index] = img;
          setLoadedCount((c) => c + 1);
          if (index === 0) setHeroReady(true);
          resolve();
        };
        img.onerror = () => {
          resolve();
        };
      });

    const runPreload = async () => {
      await loadFrame(0);
      const priorityIndices = [29, 59, 89, 119, 15, 45, 75, 105];
      await Promise.all(priorityIndices.map((idx) => loadFrame(idx)));

      const prioritySet = new Set([0, ...priorityIndices]);
      const remaining: number[] = [];
      for (let i = 0; i < TOTAL_FRAMES; i++) {
        if (!prioritySet.has(i)) remaining.push(i);
      }

      const batchSize = 10;
      for (let i = 0; i < remaining.length; i += batchSize) {
        if (cancelled) return;
        await Promise.all(remaining.slice(i, i + batchSize).map((idx) => loadFrame(idx)));
      }
    };

    runPreload();

    return () => {
      cancelled = true;
    };
  }, []);

  // Draw the current frame onto the high-DPI canvas with seamless #050505 edge melting
  // and complete removal of the bottom-right sparkle watermark.
  const drawFrame = (p: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const frameFloat = scrollProgressToFrameIndex(p);
    const nearestIdx = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(frameFloat)));
    let img = imagesRef.current[nearestIdx];

    if (!img) {
      for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
        if (nearestIdx - offset >= 0 && imagesRef.current[nearestIdx - offset]) {
          img = imagesRef.current[nearestIdx - offset];
          break;
        }
        if (nearestIdx + offset < TOTAL_FRAMES && imagesRef.current[nearestIdx + offset]) {
          img = imagesRef.current[nearestIdx + offset];
          break;
        }
      }
    }
    if (!img) return;

    const w = canvas.width;
    const h = canvas.height;
    if (w === 0 || h === 0) return;

    // Pure charcoal canvas fill matching page #050505
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, w, h);

    // Crop the bottom 15% of the source frame (720 * 0.85 = 612px)
    const cropBottomRatio = 0.85;
    const srcW = img.naturalWidth;
    const srcH = Math.floor(img.naturalHeight * cropBottomRatio);
    const srcAspect = srcW / srcH;
    const dstAspect = w / h;

    const isDesktop = canvas.clientWidth >= 768;
    const pose = getCameraPose(p, isDesktop);

    let drawW: number;
    let drawH: number;
    if (dstAspect > srcAspect) {
      drawH = h * pose.scale;
      drawW = drawH * srcAspect;
    } else {
      drawW = w * Math.min(0.95, pose.scale + 0.08);
      drawH = drawW / srcAspect;
    }

    const drawX = (w - drawW) * 0.5 + w * pose.offsetXRatio;
    const drawY = (h - drawH) * 0.5 + h * pose.offsetYRatio;

    ctx.drawImage(img, 0, 0, srcW, srcH, drawX, drawY, drawW, drawH);

    // Surgical corner mask for the sparkle watermark top tip (x=1136..1183, y=576..612 in source),
    // which sits completely outside the headphone silhouette (max x=1060).
    const patchCx = drawX + drawW * 0.906;
    const patchCy = drawY + drawH * 0.975;
    const patchR = drawW * 0.115;
    const cornerMask = ctx.createRadialGradient(patchCx, patchCy, patchR * 0.25, patchCx, patchCy, patchR);
    cornerMask.addColorStop(0, 'rgba(5, 5, 5, 1)');
    cornerMask.addColorStop(0.58, 'rgba(5, 5, 5, 0.98)');
    cornerMask.addColorStop(1, 'rgba(5, 5, 5, 0)');
    ctx.fillStyle = cornerMask;
    ctx.fillRect(patchCx - patchR, patchCy - patchR, patchR * 2, patchR * 2);

    // Wide elliptical & edge feathering so the frame's darker studio floor/edges melt
    // seamlessly into #050505 with zero visible rectangular boundary.
    const bottomFadeH = Math.max(60, drawH * 0.24);
    const bottomGrad = ctx.createLinearGradient(0, drawY + drawH - bottomFadeH, 0, drawY + drawH + 4);
    bottomGrad.addColorStop(0, 'rgba(5, 5, 5, 0)');
    bottomGrad.addColorStop(0.55, 'rgba(5, 5, 5, 0.72)');
    bottomGrad.addColorStop(1, 'rgba(5, 5, 5, 1)');
    ctx.fillStyle = bottomGrad;
    ctx.fillRect(drawX - 4, drawY + drawH - bottomFadeH, drawW + 8, bottomFadeH + 8);

    const topFadeH = Math.max(40, drawH * 0.16);
    const topGrad = ctx.createLinearGradient(0, drawY - 2, 0, drawY + topFadeH);
    topGrad.addColorStop(0, 'rgba(5, 5, 5, 1)');
    topGrad.addColorStop(0.5, 'rgba(5, 5, 5, 0.62)');
    topGrad.addColorStop(1, 'rgba(5, 5, 5, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(drawX - 4, drawY - 2, drawW + 8, topFadeH + 4);

    const sideFadeW = Math.max(56, drawW * 0.18);
    const leftGrad = ctx.createLinearGradient(drawX - 2, 0, drawX + sideFadeW, 0);
    leftGrad.addColorStop(0, 'rgba(5, 5, 5, 1)');
    leftGrad.addColorStop(0.45, 'rgba(5, 5, 5, 0.7)');
    leftGrad.addColorStop(1, 'rgba(5, 5, 5, 0)');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(drawX - 2, drawY - 2, sideFadeW + 4, drawH + 4);

    const rightGrad = ctx.createLinearGradient(drawX + drawW - sideFadeW, 0, drawX + drawW + 2, 0);
    rightGrad.addColorStop(0, 'rgba(5, 5, 5, 0)');
    rightGrad.addColorStop(0.55, 'rgba(5, 5, 5, 0.7)');
    rightGrad.addColorStop(1, 'rgba(5, 5, 5, 1)');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(drawX + drawW - sideFadeW, drawY - 2, sideFadeW + 4, drawH + 4);

    // Subtle global elliptical vignette centered on the product draw box
    const cx = drawX + drawW * 0.48;
    const cy = drawY + drawH * 0.48;
    const outerR = Math.max(drawW, drawH) * 0.56;
    const vig = ctx.createRadialGradient(cx, cy, outerR * 0.48, cx, cy, outerR);
    vig.addColorStop(0, 'rgba(5, 5, 5, 0)');
    vig.addColorStop(0.72, 'rgba(5, 5, 5, 0.35)');
    vig.addColorStop(1, 'rgba(5, 5, 5, 0.98)');
    ctx.fillStyle = vig;
    ctx.fillRect(drawX - 4, drawY - 4, drawW + 8, drawH + 8);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      lastRenderKeyRef.current = '';
      drawFrame(smoothProgressRef.current);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const computeScrollTarget = () => {
      const rect = container.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) {
        targetProgressRef.current = 0;
        return;
      }
      const raw = -rect.top / scrollable;
      targetProgressRef.current = Math.max(0, Math.min(1, raw));
    };

    computeScrollTarget();
    window.addEventListener('scroll', computeScrollTarget, { passive: true });

    let rafId = 0;
    const tick = () => {
      const target = targetProgressRef.current;
      const current = smoothProgressRef.current;
      const delta = target - current;

      const next = Math.abs(delta) < 0.00025 ? target : current + delta * 0.14;
      smoothProgressRef.current = next;

      const frameFloat = scrollProgressToFrameIndex(next);
      const roundedFrame = Math.round(frameFloat);
      const renderKey = `${roundedFrame}:${Math.round(next * 500)}`;

      if (renderKey !== lastRenderKeyRef.current || !heroReady) {
        drawFrame(next);
        if (imagesRef.current[roundedFrame]) {
          lastRenderKeyRef.current = renderKey;
        }
      }

      setProgress((prev) => (Math.abs(prev - next) > 0.002 ? next : prev));
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('scroll', computeScrollTarget);
      window.cancelAnimationFrame(rafId);
    };
  }, [heroReady]);

  useEffect(() => {
    if (heroReady) {
      drawFrame(smoothProgressRef.current);
    }
  }, [heroReady]);

  const jumpToProgress = (targetP: number) => {
    const container = containerRef.current;
    if (!container) return;
    const top = container.offsetTop;
    const scrollable = container.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + scrollable * targetP,
      behavior: 'smooth',
    });
  };

  const heroOp = progress < 0.11 ? 1 : Math.max(0, 1 - (progress - 0.11) / 0.05);
  const ch2Op = chapterOpacity(progress, 0.15, 0.21, 0.35, 0.4);
  const ch3Op = chapterOpacity(progress, 0.4, 0.46, 0.6, 0.65);
  const ch4Op = chapterOpacity(progress, 0.65, 0.71, 0.8, 0.85);
  const ch5Op = progress < 0.87 ? 0 : Math.min(1, (progress - 0.87) / 0.07);

  const internalRevealIntensity = chapterOpacity(progress, 0.2, 0.45, 0.78, 0.92);

  return (
    <section
      id="overview"
      ref={containerRef}
      className="relative h-[620vh] w-full bg-[#050505]"
      aria-label="Sony WH-1000XM6 Interactive Disassembly"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050505]">
        {/* Extremely subtle radial glow (#050505 -> #050815) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 54% at 50% 48%, #050815 0%, #050505 74%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(0, 80, 255, 0.09) 0%, rgba(0, 214, 255, 0.035) 28%, rgba(5, 5, 5, 0) 62%)',
            opacity: 0.45 + internalRevealIntensity * 0.55,
          }}
        />

        {/* Hardware-accelerated canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full will-change-transform"
        />

        {/* ============================================================
            BEAT 1 (0–15%): HERO — Centered above product
           ============================================================ */}
        <div
          style={{
            opacity: heroOp,
            transform: `translate3d(0, ${(1 - heroOp) * -22}px, 0)`,
            pointerEvents: heroOp > 0.2 ? 'auto' : 'none',
          }}
          className="absolute inset-0 flex flex-col items-center justify-between px-6 pt-14 pb-8 text-center will-change-transform sm:pt-24 sm:pb-10"
        >
          <div className="flex flex-col items-center">
            <h1 className="text-4xl font-semibold tracking-[-0.04em] text-white/95 sm:text-5xl lg:text-[4rem] lg:leading-[1.03]">
              Sony WH&#8209;1000XM6
            </h1>
            <p className="mt-1.5 bg-gradient-to-r from-white via-white/90 to-[#00D6FF] bg-clip-text text-lg font-medium tracking-[-0.02em] text-transparent sm:text-xl lg:text-2xl">
              Silence, perfected.
            </p>
            <p className="mt-1.5 max-w-lg text-xs font-normal leading-relaxed text-white/60 sm:text-sm">
              Flagship wireless noise cancelling, re&#8209;engineered for a world that never stops.
            </p>
          </div>

          <div
            style={{ opacity: Math.max(0, 1 - progress * 18) }}
            className="flex flex-col items-center gap-2"
          >
            <span className="text-[10px] font-medium tracking-[0.22em] text-white/45 uppercase sm:text-[11px]">
              Scroll to explore architecture
            </span>
            <div className="flex h-7 w-4 items-start justify-center rounded-full border border-white/20 p-1">
              <ArrowDown className="h-2.5 w-2.5 animate-bounce text-[#00D6FF]" />
            </div>
          </div>
        </div>

        {/* ============================================================
            BEAT 2 (15–40%): SOFT EXPLOSION — Left Aligned (clear lane)
           ============================================================ */}
        <div
          style={{
            opacity: ch2Op,
            transform: `translate3d(${(1 - ch2Op) * -28}px, 0, 0)`,
            pointerEvents: ch2Op > 0.25 ? 'auto' : 'none',
          }}
          className="absolute inset-y-0 inset-x-0 flex items-end justify-center px-5 pb-7 md:inset-x-auto md:left-0 md:items-center md:justify-start md:px-10 md:pb-0 lg:px-14 will-change-transform"
        >
          <div className="w-full max-w-[342px] md:max-w-[320px] lg:max-w-[340px] rounded-2xl border border-white/[0.06] bg-[#050505]/80 p-5 backdrop-blur-md md:border-transparent md:bg-transparent md:p-0 md:backdrop-blur-none">
            <div className="mb-2 md:mb-3 flex items-center gap-3">
              <span className="h-[2px] w-7 accent-rule" />
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#00D6FF] uppercase">
                01 / Acoustic Architecture
              </span>
            </div>
            <h2 className="text-2xl font-semibold tracking-[-0.035em] text-white/95 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.08]">
              Precision-engineered for silence.
            </h2>
            <p className="mt-2.5 md:mt-4 text-[13px] sm:text-sm leading-relaxed text-white/60 lg:text-[15px]">
              Custom 40mm carbon-fiber dome drivers rest inside hermetically sealed acoustic chambers,
              decoupled from a spring-steel and magnesium chassis. Sculpted memory-foam cushions create
              an effortless passive seal built for all-day comfort.
            </p>
            <div className="mt-6 flex items-center gap-6 border-t border-white/10 pt-4 text-xs text-white/55">
              <div>
                <div className="font-semibold text-white/90">40 mm</div>
                <div>Carbon Dome Driver</div>
              </div>
              <div className="h-6 w-px bg-white/10" />
              <div>
                <div className="font-semibold text-white/90">242 g</div>
                <div>Featherweight Build</div>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================
            BEAT 3 (40–65%): NOISE CANCELLING — Right Aligned (clear lane)
           ============================================================ */}
        <div
          style={{
            opacity: ch3Op,
            transform: `translate3d(${(1 - ch3Op) * 28}px, 0, 0)`,
            pointerEvents: ch3Op > 0.25 ? 'auto' : 'none',
          }}
          className="absolute inset-y-0 inset-x-0 flex items-end justify-center px-5 pb-7 md:inset-x-auto md:right-0 md:items-center md:justify-start md:px-10 md:pb-0 lg:px-14 will-change-transform"
        >
          <div className="w-full max-w-[342px] md:max-w-[320px] lg:max-w-[340px] rounded-2xl border border-white/[0.06] bg-[#050505]/80 p-5 backdrop-blur-md md:border-transparent md:bg-transparent md:p-0 md:backdrop-blur-none">
            <div className="mb-2 md:mb-3 flex items-center gap-3">
              <span className="h-[2px] w-7 accent-rule" />
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#00D6FF] uppercase">
                02 / Multi-Mic Processing
              </span>
            </div>
            <h2 className="text-2xl font-semibold tracking-[-0.035em] text-white/95 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.08]">
              Adaptive noise cancelling, redefined.
            </h2>
            <ul className="mt-3 md:mt-5 space-y-2 md:space-y-3 text-[13px] sm:text-sm leading-relaxed text-white/65 lg:text-[15px]">
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0050FF] shadow-[0_0_8px_#00D6FF]" />
                <span>Multi-microphone array listens in every direction.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0094FF] shadow-[0_0_8px_#00D6FF]" />
                <span>Real-time noise analysis adapts to your environment.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00D6FF] shadow-[0_0_8px_#00D6FF]" />
                <span>Your music stays pure—planes, trains, and crowds fade away.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* ============================================================
            BEAT 4 (65–85%): SOUND QUALITY & UPSCALING — Left Aligned (clear lane)
           ============================================================ */}
        <div
          style={{
            opacity: ch4Op,
            transform: `translate3d(${(1 - ch4Op) * -28}px, 0, 0)`,
            pointerEvents: ch4Op > 0.25 ? 'auto' : 'none',
          }}
          className="absolute inset-y-0 inset-x-0 flex items-end justify-center px-5 pb-7 md:inset-x-auto md:left-0 md:items-center md:justify-start md:px-10 md:pb-0 lg:px-16 will-change-transform"
        >
          <div className="w-full max-w-[342px] md:max-w-[360px] rounded-2xl border border-white/[0.06] bg-[#050505]/80 p-5 backdrop-blur-md md:border-transparent md:bg-transparent md:p-0 md:backdrop-blur-none">
            <div className="mb-2 md:mb-3 flex items-center gap-3">
              <span className="h-[2px] w-7 accent-rule" />
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#00D6FF] uppercase">
                03 / High-Resolution Audio
              </span>
            </div>
            <h2 className="text-2xl font-semibold tracking-[-0.035em] text-white/95 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.08]">
              Immersive, lifelike sound.
            </h2>
            <p className="mt-2.5 md:mt-4 text-[13px] sm:text-sm leading-relaxed text-white/60 lg:text-[15px]">
              High-flux neodymium magnets, oxygen-free copper voice coils, and resonant-free acoustic
              chambers unlock an expansive, tactile soundstage. DSEE Extreme™ AI-enhanced upscaling
              restores subtle harmonics, breath, and studio presence to compressed streams.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#00D6FF]/25 bg-[#0050FF]/10 px-3.5 py-1.5 text-xs font-medium text-[#00D6FF]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>LDAC 990 kbps · 24-bit / 96 kHz</span>
            </div>
          </div>
        </div>

        {/* ============================================================
            BEAT 5 (85–100%): REASSEMBLY & FINAL HERO LOCK-IN — Centered below
           ============================================================ */}
        <div
          style={{
            opacity: ch5Op,
            transform: `translate3d(0, ${(1 - ch5Op) * 26}px, 0)`,
            pointerEvents: ch5Op > 0.25 ? 'auto' : 'none',
          }}
          className="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-10 pt-20 text-center will-change-transform sm:pb-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/85 to-transparent"
          />
          <div className="relative z-10 flex max-w-2xl flex-col items-center">
            <h2 className="text-3xl font-semibold tracking-[-0.04em] text-white/95 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.05]">
              Hear everything. Feel nothing else.
            </h2>
            <p className="mt-2.5 text-sm font-normal text-white/65 sm:text-base">
              WH&#8209;1000XM6. Designed for focus, crafted for comfort.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-5">
              <button
                type="button"
                onClick={onExperienceClick}
                className="cta-primary-pill cursor-pointer rounded-full px-7 py-3 text-sm font-semibold tracking-tight text-white"
              >
                Experience WH&#8209;1000XM6
              </button>
              <button
                type="button"
                onClick={onSeeSpecsClick}
                className="group inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-white/75 transition-colors hover:text-[#00D6FF]"
              >
                <span>See full specs</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right-edge ultra-minimal chapter indicator */}
        <aside
          aria-label="Scroll chapter progress"
          className="absolute right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
        >
          {CHAPTER_MARKERS.map((marker, idx) => {
            const nextTarget =
              idx < CHAPTER_MARKERS.length - 1 ? CHAPTER_MARKERS[idx + 1].targetProgress : 1.01;
            const prevBound = idx === 0 ? 0 : marker.targetProgress - 0.12;
            const isActive = progress >= prevBound && progress < nextTarget - 0.08;
            return (
              <button
                key={marker.label}
                type="button"
                onClick={() => jumpToProgress(marker.targetProgress)}
                className="group flex cursor-pointer items-center gap-2.5 py-0.5 focus:outline-none"
                title={marker.name}
              >
                <span
                  className={`text-[10px] font-medium tracking-[0.16em] uppercase transition-all duration-300 ${
                    isActive
                      ? 'translate-x-0 text-[#00D6FF] opacity-100'
                      : 'translate-x-1 text-white/40 opacity-0 group-hover:translate-x-0 group-hover:opacity-90'
                  }`}
                >
                  {marker.name}
                </span>
                <span
                  className={`block h-[2px] rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-6 bg-gradient-to-r from-[#0050FF] to-[#00D6FF] shadow-[0_0_10px_#00D6FF]'
                      : 'w-2.5 bg-white/20 group-hover:w-4 group-hover:bg-white/50'
                  }`}
                />
              </button>
            );
          })}
        </aside>

        {/* Subtle frame-buffer progress hairline (only shown while remaining frames stream) */}
        {loadedCount < TOTAL_FRAMES && (
          <div className="pointer-events-none absolute bottom-3 left-6 z-20 flex items-center gap-2 text-[10px] tracking-[0.16em] text-white/35 uppercase">
            <span className="h-1 w-16 overflow-hidden rounded-full bg-white/10">
              <span
                className="block h-full bg-gradient-to-r from-[#0050FF] to-[#00D6FF] transition-all duration-200"
                style={{ width: `${Math.round((loadedCount / TOTAL_FRAMES) * 100)}%` }}
              />
            </span>
            <span>{Math.round((loadedCount / TOTAL_FRAMES) * 100)}%</span>
          </div>
        )}
      </div>
    </section>
  );
};
