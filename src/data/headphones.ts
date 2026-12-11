export const TOTAL_FRAMES = 120;

export const FRAME_URLS: string[] = Array.from({ length: TOTAL_FRAMES }, (_, i) => {
  const num = String(i + 1).padStart(3, '0');
  return `/frames/ezgif-frame-${num}.jpg`;
});

/**
 * Maps normalized scroll progress [0..1] to continuous frame index [0..TOTAL_FRAMES - 1].
 *
 * The 120 source frames progress from fully assembled (frame 1) through disassembly
 * and internal hardware explosion (frame 120).
 *
 * Across the 5 scrollytelling chapters:
 * - 0.00 - 0.15 (Hero): frames 0 -> 29 (assembled with dramatic rim-light sweep)
 * - 0.15 - 0.40 (Precision-engineered): frames 29 -> 67 (soft explosion of cups & band)
 * - 0.40 - 0.65 (Adaptive ANC): frames 67 -> 103 (multi-mic array & PCB reveal)
 * - 0.65 - 0.85 (Lifelike sound): frames 103 -> 119 (full exploded driver/coil/magnet)
 * - 0.85 - 1.00 (Reassembly lock-in): eased reverse 119 -> 0 (components glide back)
 */
export function scrollProgressToFrameIndex(progress: number): number {
  const p = Math.max(0, Math.min(1, progress));

  if (p <= 0.15) {
    const t = p / 0.15;
    return t * 29;
  }
  if (p <= 0.4) {
    const t = (p - 0.15) / 0.25;
    return 29 + t * (67 - 29);
  }
  if (p <= 0.65) {
    const t = (p - 0.4) / 0.25;
    return 67 + t * (103 - 67);
  }
  if (p <= 0.85) {
    const t = (p - 0.65) / 0.2;
    return 103 + t * (119 - 103);
  }

  // 0.85 -> 1.00: smooth cubic ease-in-out reassembly back to frame 0 (hero lock-in)
  const raw = (p - 0.85) / 0.15;
  const eased = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
  return 119 * (1 - eased);
}

export interface ChapterSpec {
  id: string;
  range: [number, number];
  eyebrow: string;
  title: string;
  subtitle?: string;
}

export const TECH_PILLARS = [
  {
    tag: '01 / SILICON',
    title: 'Dual-Core QN3e + V2 Architecture',
    metric: '12-Mic Real-Time Array',
    description:
      'Dedicated noise-cancelling silicon samples ambient pressure and acoustic reflections 700 times per second, cancelling sudden city transients before they reach your ear.',
  },
  {
    tag: '02 / TRANSDUCER',
    title: '40mm Carbon Composite Dome',
    metric: '4 Hz – 40,000 Hz',
    description:
      'Ultra-rigid carbon-fiber dome geometry paired with a high-compliance urethane edge yields airy highs, uncolored vocals, and seismic sub-bass control.',
  },
  {
    tag: '03 / AI UPSCALING',
    title: 'DSEE Extreme™ Neural Restoration',
    metric: '24-bit / 96 kHz LDAC',
    description:
      'Trained on studio masters, edge AI reconstructs high-frequency harmonics lost in streaming compression—bringing breath, brass, and room decay back to life.',
  },
  {
    tag: '04 / ERGONOMICS',
    title: 'Zero-Pressure Stealth Acoustics',
    metric: '242g Magnesium Yoke',
    description:
      'Soft-fit vegan leather cushions and a seamless stepless headband distribute clamping force evenly for uninterrupted 38-hour listening flights.',
  },
];

export const ANC_ENVIRONMENTS = [
  {
    id: 'cabin',
    label: 'Cabin Altitude',
    dbReduction: '-44 dB',
    ambientDb: '82 dB Jet Rumble',
    residualDb: '38 dB Whisper Floor',
    activeMics: '8 Outer + 4 Inner Feedback',
    summary:
      'Barometric sensors calibrate low-frequency turbine drone cancellation automatically at cruising altitude, preserving vocal warmth without cabin pressure.',
    spectrum: [92, 86, 78, 64, 52, 42, 35, 30, 26, 22, 18, 16],
  },
  {
    id: 'transit',
    label: 'City Transit',
    dbReduction: '-41 dB',
    ambientDb: '76 dB Urban Rail & Traffic',
    residualDb: '35 dB Quiet Studio',
    activeMics: 'Beamforming + Wind Shield',
    summary:
      'Adaptive beamforming isolates oncoming rail screech and unpredictable street horns while physical mesh wind shrouds silence gusts up to 45 km/h.',
    spectrum: [74, 80, 88, 84, 72, 60, 48, 39, 32, 26, 21, 18],
  },
  {
    id: 'focus',
    label: 'Studio Focus',
    dbReduction: '-39 dB',
    ambientDb: '64 dB Open Workspace',
    residualDb: '25 dB Near-Total Stillness',
    activeMics: 'Voice-Band Adaptive Filter',
    summary:
      'Targeted mid-band suppression eliminates HVAC hum, mechanical keyboards, and nearby chatter—leaving only pure acoustic headroom.',
    spectrum: [48, 56, 68, 76, 82, 74, 58, 42, 31, 24, 19, 14],
  },
];

export const FULL_SPECS = [
  { label: 'Driver Unit', value: '40 mm (1.57 in), carbon-fiber dome + OFC voice coil' },
  { label: 'Acoustic Processing', value: 'HD Noise Cancelling Processor QN3e + Integrated Processor V2' },
  { label: 'Microphone Array', value: '12 precision MEMS microphones (8 feedforward, 4 feedback)' },
  { label: 'Frequency Response', value: '4 Hz – 40,000 Hz (JEITA / Wired & LDAC Active)' },
  { label: 'Wireless Audio', value: 'Bluetooth 5.4, LDAC, AAC, SBC, LC3 (LE Audio Ready)' },
  { label: 'Upscaling Engine', value: 'DSEE Extreme™ Edge-AI Audio Restoration' },
  { label: 'Battery Life', value: 'Up to 38 hours (ANC On) / 52 hours (ANC Off)' },
  { label: 'Quick Charge', value: '3 min USB-PD charge delivers up to 4 hours playback' },
  { label: 'Chassis & Finish', value: 'Matte Obsidian Anodized Magnesium & Soft-Fit Acoustic Leather' },
  { label: 'Weight', value: 'Approx. 242 g (8.54 oz)' },
];
