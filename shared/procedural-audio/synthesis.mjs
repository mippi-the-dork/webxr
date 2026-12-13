import {SAMPLE_RATE} from "./catalog.mjs";
function hashStr(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed) {
  let s = (typeof seed === 'string' ? hashStr(seed) : (seed >>> 0)) || 123456789;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function softClip(x, drive = 1.45) {
  return Math.tanh(x * drive) / Math.tanh(drive);
}

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function applyBiquad(buf, type, freq, Q, gainDb = 0) {
  const w0 = (2 * Math.PI * freq) / SAMPLE_RATE;
  const cosW0 = Math.cos(w0);
  const sinW0 = Math.sin(w0);
  const alpha = sinW0 / (2 * Q);
  const A = Math.pow(10, gainDb / 40);

  let b0, b1, b2, a0, a1, a2;
  if (type === 'peaking') {
    b0 = 1 + alpha * A; b1 = -2 * cosW0; b2 = 1 - alpha * A;
    a0 = 1 + alpha / A; a1 = -2 * cosW0; a2 = 1 - alpha / A;
  } else if (type === 'bandpass') {
    b0 = alpha; b1 = 0; b2 = -alpha;
    a0 = 1 + alpha; a1 = -2 * cosW0; a2 = 1 - alpha;
  } else if (type === 'highpass') {
    b0 = (1 + cosW0) / 2; b1 = -(1 + cosW0); b2 = (1 + cosW0) / 2;
    a0 = 1 + alpha; a1 = -2 * cosW0; a2 = 1 - alpha;
  } else {
    b0 = (1 - cosW0) / 2; b1 = 1 - cosW0; b2 = (1 - cosW0) / 2;
    a0 = 1 + alpha; a1 = -2 * cosW0; a2 = 1 - alpha;
  }

  const nb0 = b0 / a0, nb1 = b1 / a0, nb2 = b2 / a0;
  const na1 = a1 / a0, na2 = a2 / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < buf.length; i++) {
    const x0 = buf[i];
    const y0 = nb0 * x0 + nb1 * x1 + nb2 * x2 - na1 * y1 - na2 * y2;
    x2 = x1; x1 = x0;
    y2 = y1; y1 = y0;
    buf[i] = y0;
  }
}

/**
 * Ear-Safe Mastering & Loop Boundary Conditioning:
 * - Enforces -9 dB peaking cut at 3,200 Hz + 2,400..4,200 Hz LPF ceiling (no shrill fatigue)
 * - Optional -14.5 dB spectral carve at 880 Hz for Batch 05 Evolution Layers
 * - Exact -3.0 to -1.8 dBFS normalization
 */
function finalizeMaster(channelsArr, targetDbfs = -2.2, { isLoop = false, carveMid = false, maxCeilHz = 3800, abruptEnd = false } = {}) {
  const xfadeS = Math.min(Math.floor(0.012 * SAMPLE_RATE), Math.floor(channelsArr[0].length * 0.1));
  const fadeInS = Math.floor(0.002 * SAMPLE_RATE);
  const fadeOutS = Math.floor(0.004 * SAMPLE_RATE);

  let peak = 0;
  for (const ch of channelsArr) {
    if (carveMid) applyBiquad(ch, 'peaking', 880, 0.95, -14.5);
    applyBiquad(ch, 'peaking', 3200, 1.35, -9.0);
    applyBiquad(ch, 'lowpass', maxCeilHz, 0.7071, 0);

    if (isLoop && xfadeS > 16) {
      // Equal-power tail wrap for clickless looping
      for (let i = 0; i < xfadeS; i++) {
        const t = i / xfadeS;
        const gIn = Math.sin(t * Math.PI * 0.5);
        const gOut = Math.cos(t * Math.PI * 0.5);
        const tailIdx = ch.length - xfadeS + i;
        const blended = ch[i] * gIn + ch[tailIdx] * gOut;
        ch[i] = blended;
      }
    } else {
      for (let i = 0; i < Math.min(ch.length, fadeInS); i++) ch[i] *= i / fadeInS;
      if (!abruptEnd) {
        for (let i = 0; i < Math.min(ch.length, fadeOutS); i++) {
          ch[ch.length - fadeOutS + i] *= 1 - (i / fadeOutS);
        }
      }
      if (ch.length > 0) ch[ch.length - 1] = 0;
    }

    for (let i = 0; i < ch.length; i++) {
      const a = Math.abs(ch[i]);
      if (a > peak) peak = a;
    }
  }

  if (peak < 1e-7) return -120.0;
  const clampedTarget = Math.max(-3.0, Math.min(-1.8, targetDbfs));
  const targetLin = Math.pow(10, clampedTarget / 20);
  const scale = targetLin / peak;
  for (const ch of channelsArr) {
    for (let i = 0; i < ch.length; i++) ch[i] *= scale;
  }
  return 20 * Math.log10(targetLin);
}

// =========================================================================
// 3. KLATT-STYLE 3-FORMANT (F1/F2/F3) PHONEME VOICE ENGINE (BATCH 05)
// =========================================================================
const PHONEMES = {
  AA: { f1: 730, f2: 1090, f3: 2440, v: 1, dur: 0.085, amp: 1.0 },
  AE: { f1: 660, f2: 1720, f3: 2410, v: 1, dur: 0.085, amp: 1.0 },
  AH: { f1: 520, f2: 1190, f3: 2390, v: 1, dur: 0.065, amp: 0.9 },
  AO: { f1: 570, f2: 840,  f3: 2410, v: 1, dur: 0.085, amp: 1.0 },
  AY: { f1: 710, f2: 1580, f3: 2450, v: 1, dur: 0.105, amp: 1.0 },
  EH: { f1: 530, f2: 1840, f3: 2480, v: 1, dur: 0.075, amp: 0.95 },
  ER: { f1: 490, f2: 1350, f3: 1690, v: 1, dur: 0.080, amp: 0.92 },
  EY: { f1: 460, f2: 2050, f3: 2550, v: 1, dur: 0.095, amp: 1.0 },
  IH: { f1: 390, f2: 1990, f3: 2550, v: 1, dur: 0.068, amp: 0.92 },
  IY: { f1: 270, f2: 2290, f3: 3010, v: 1, dur: 0.085, amp: 0.98 },
  OW: { f1: 450, f2: 820,  f3: 2380, v: 1, dur: 0.095, amp: 1.0 },
  UW: { f1: 300, f2: 870,  f3: 2240, v: 1, dur: 0.085, amp: 0.95 },
  L:  { f1: 360, f2: 1050, f3: 2400, v: 1, dur: 0.055, amp: 0.72 },
  R:  { f1: 420, f2: 1300, f3: 1680, v: 1, dur: 0.055, amp: 0.75 },
  M:  { f1: 280, f2: 900,  f3: 2200, v: 1, dur: 0.060, amp: 0.65 },
  N:  { f1: 280, f2: 1450, f3: 2400, v: 1, dur: 0.058, amp: 0.68 },
  NG: { f1: 280, f2: 1900, f3: 2500, v: 1, dur: 0.062, amp: 0.68 },
  W:  { f1: 310, f2: 680,  f3: 2200, v: 1, dur: 0.055, amp: 0.72 },
  Y:  { f1: 290, f2: 2150, f3: 2900, v: 1, dur: 0.055, amp: 0.75 },
  S:  { f1: 320, f2: 1800, f3: 3200, f: 1, dur: 0.072, amp: 0.58 },
  SH: { f1: 320, f2: 1700, f3: 2450, f: 1, dur: 0.078, amp: 0.62 },
  F:  { f1: 340, f2: 1400, f3: 2600, f: 1, dur: 0.065, amp: 0.45 },
  TH: { f1: 340, f2: 1500, f3: 2700, f: 1, dur: 0.062, amp: 0.42 },
  V:  { f1: 340, f2: 1350, f3: 2450, v: 1, f: 1, dur: 0.058, amp: 0.65 },
  Z:  { f1: 320, f2: 1750, f3: 3000, v: 1, f: 1, dur: 0.068, amp: 0.68 },
  JH: { f1: 320, f2: 1850, f3: 2550, v: 1, p: 1, dur: 0.068, amp: 0.72 },
  CH: { f1: 320, f2: 1850, f3: 2550, p: 1, f: 1, dur: 0.068, amp: 0.65 },
  HH: { f1: 480, f2: 1400, f3: 2400, f: 1, dur: 0.052, amp: 0.38 },
  P:  { f1: 300, f2: 1100, f3: 2200, p: 1, dur: 0.052, amp: 0.52 },
  B:  { f1: 300, f2: 1100, f3: 2200, v: 1, p: 1, dur: 0.052, amp: 0.65 },
  T:  { f1: 320, f2: 1650, f3: 2750, p: 1, dur: 0.054, amp: 0.60 },
  D:  { f1: 320, f2: 1650, f3: 2750, v: 1, p: 1, dur: 0.054, amp: 0.68 },
  K:  { f1: 320, f2: 1450, f3: 2350, p: 1, dur: 0.056, amp: 0.58 },
  G:  { f1: 320, f2: 1450, f3: 2350, v: 1, p: 1, dur: 0.056, amp: 0.68 },
  _:  { f1: 400, f2: 1400, f3: 2400, dur: 0.075, amp: 0.0 }
};

const VOICE_SCRIPTS = {
  vo_engine_warning:       ['EH', 'N', 'JH', 'IH', 'N', '_', 'F', 'EY', 'L', 'Y', 'ER', '_', 'IH', 'M', 'IH', 'N', 'AH', 'N', 'T'],
  vo_engine_off:           ['EH', 'N', 'JH', 'IH', 'N', '_', 'AO', 'F', 'L', 'AY', 'N'],
  vo_engine_restored:      ['EH', 'N', 'JH', 'IH', 'N', '_', 'AA', 'P', 'ER', 'EY', 'SH', 'AH', 'N', 'AH', 'L'],
  vo_nitro_jammed:         ['N', 'AY', 'T', 'R', 'OW', '_', 'S', 'IH', 'S', 'T', 'AH', 'M', '_', 'K', 'AA', 'M', 'P', 'R', 'AH', 'M', 'AY', 'Z', 'D'],
  vo_nitro_restored:       ['N', 'AY', 'T', 'R', 'OW', '_', 'S', 'IH', 'S', 'T', 'AH', 'M', '_', 'R', 'IH', 'S', 'T', 'AO', 'R', 'D'],
  vo_durability_critical:  ['K', 'R', 'IH', 'T', 'IH', 'K', 'AH', 'L', '_', 'S', 'T', 'R', 'AH', 'K', 'CH', 'ER', 'AH', 'L', '_', 'D', 'AE', 'M', 'IH', 'JH'],
  vo_elite_detected:       ['HH', 'AA', 'S', 'T', 'AY', 'L', '_', 'S', 'IH', 'G', 'N', 'AH', 'CH', 'ER', '_', 'D', 'IH', 'T', 'EH', 'K', 'T', 'IH', 'D'],
  vo_boss_detected:        ['EH', 'K', 'S', 'T', 'R', 'IY', 'M', '_', 'TH', 'R', 'EH', 'T', '_', 'D', 'IH', 'T', 'EH', 'K', 'T', 'IH', 'D'],
  vo_artillery_warning:    ['IH', 'N', 'K', 'AH', 'M', 'IH', 'NG', '_', 'AA', 'R', 'T', 'IH', 'L', 'ER', 'IY'],
  vo_evolution_available:  ['W', 'EH', 'P', 'AH', 'N', '_', 'EH', 'V', 'AH', 'L', 'UW', 'SH', 'AH', 'N', '_', 'AH', 'V', 'EY', 'L', 'AH', 'B', 'AH', 'L'],
  vo_evolution_complete:   ['W', 'EH', 'P', 'AH', 'N', '_', 'EH', 'V', 'AH', 'L', 'UW', 'SH', 'AH', 'N', '_', 'K', 'AH', 'M', 'P', 'L', 'IY', 'T'],
  vo_final_minute:         ['S', 'IH', 'K', 'S', 'T', 'IY', '_', 'S', 'EH', 'K', 'AH', 'N', 'D', 'Z', '_', 'R', 'IH', 'M', 'EY', 'N', 'IH', 'NG'],
  vo_victory:              ['S', 'ER', 'K', 'IH', 'T', '_', 'K', 'AH', 'M', 'P', 'L', 'IY', 'T'],
  vo_defeat:               ['T', 'ER', 'M', 'IH', 'N', 'AH', 'L', '_', 'S', 'IH', 'S', 'T', 'AH', 'M', '_', 'F', 'EY', 'L', 'Y', 'ER']
};

function synthesizeKlattVoice(asset) {
  const script = VOICE_SCRIPTS[asset.assetId] || ['S', 'IH', 'S', 'T', 'AH', 'M'];
  const rng = makeRng(`${asset.assetId}_klatt`);
  const preS = Math.floor(0.08 * SAMPLE_RATE);
  const postS = Math.floor(0.09 * SAMPLE_RATE);

  let speechS = 0;
  const segs = script.map(sym => {
    const ph = PHONEMES[sym] || PHONEMES._;
    const len = Math.max(64, Math.round(ph.dur * SAMPLE_RATE));
    const s = { ph, start: speechS, len };
    speechS += len;
    return s;
  });

  const total = preS + speechS + postS;
  asset.samples = total;
  asset.duration = Number((total / SAMPLE_RATE).toFixed(4));
  const out = new Float32Array(total);

  for (let i = 0; i < preS; i++) {
    const t = i / SAMPLE_RATE;
    out[i] = (rng() * 2 - 1) * Math.exp(-t * 95) * 0.55 + Math.sin(2 * Math.PI * 1240 * t) * Math.exp(-t * 48) * 0.35;
  }

  let gPhase = 0, y1_1 = 0, y2_1 = 0, y1_2 = 0, y2_2 = 0, y1_3 = 0, y2_3 = 0, lp = 0;
  const stepRes = (x, f, bw, y1, y2) => {
    const r = Math.exp((-Math.PI * bw) / SAMPLE_RATE);
    const cosT = Math.cos((2 * Math.PI * f) / SAMPLE_RATE);
    const y0 = (1 - r * r) * Math.sin((2 * Math.PI * f) / SAMPLE_RATE) * x + 2 * r * cosT * y1 - r * r * y2;
    return [y0, y1];
  };

  for (let sIdx = 0; sIdx < segs.length; sIdx++) {
    const seg = segs[sIdx];
    const nxt = segs[Math.min(segs.length - 1, sIdx + 1)].ph;
    const ph = seg.ph;
    for (let n = 0; n < seg.len; n++) {
      const pos = seg.start + n;
      const prog = pos / Math.max(1, speechS);
      const loc = n / seg.len;
      const f0 = 112.0 - 15.0 * prog;
      gPhase = (gPhase + f0 / SAMPLE_RATE) % 1.0;

      const glot = gPhase < 0.42
        ? Math.sin((gPhase / 0.42) * Math.PI)
        : -0.25 * Math.sin(((gPhase - 0.42) / 0.58) * Math.PI);

      const w = rng() * 2 - 1;
      lp = lp * 0.55 + w * 0.45;
      const blend = Math.max(0, (loc - 0.65) / 0.35);
      const f1 = ph.f1 + (nxt.f1 - ph.f1) * blend;
      const f2 = ph.f2 + (nxt.f2 - ph.f2) * blend;
      const f3 = ph.f3 + (nxt.f3 - ph.f3) * blend;

      let env = ph.amp;
      if (ph.p) env = loc < 0.45 ? 0.04 : ph.amp * Math.exp(-(loc - 0.45) * 4.5);
      else env = ph.amp * Math.min(1, loc / 0.14) * Math.min(1, (1 - loc) / 0.14);

      let exc = (ph.v ? glot * 1.15 : 0) + (ph.f ? (w - lp) * 0.85 : 0) + (ph.p && loc >= 0.45 && loc < 0.68 ? w * 1.35 : 0);
      let r1, r2, r3;
      [r1, y2_1] = stepRes(exc, f1, 75, y1_1, y2_1); y1_1 = r1;
      [r2, y2_2] = stepRes(exc, f2, 110, y1_2, y2_2); y1_2 = r2;
      [r3, y2_3] = stepRes(exc, f3, 150, y1_3, y2_3); y1_3 = r3;

      out[preS + pos] = softClip(((r1 + r2 * 0.72 + r3 * 0.42) * env + w * 0.018) * 1.65, 1.85);
    }
  }

  const tail = preS + speechS;
  for (let i = 0; i < postS; i++) {
    const t = i / SAMPLE_RATE;
    out[tail + i] = t > 0.025 ? ((rng() * 2 - 1) * Math.exp(-(t - 0.025) * 90) * 0.6 + Math.sin(2 * Math.PI * 860 * t) * Math.exp(-(t - 0.025) * 65) * 0.25) : 0;
  }

  applyBiquad(out, 'highpass', 260, 0.85, 0);
  applyBiquad(out, 'peaking', 1750, 1.1, 4.5);
  const peakDbfs = finalizeMaster([out], asset.targetPeak, { maxCeilHz: 3500 });
  return { channels: [out], peakDbfs };
}

// =========================================================================
// 4. UNIVERSAL PROCEDURAL DSP ENGINE (ALL 708 ASSETS)
// =========================================================================
function synthesizeAsset(asset) {
  if (asset.recipe === 'klatt_voice') return synthesizeKlattVoice(asset);

  const frames = asset.samples;
  const dur = frames / SAMPLE_RATE;
  const rng = makeRng(`${asset.fileName}_${asset.varIndex}`);
  const pVar = 0.94 + rng() * 0.12;
  const L = new Float32Array(frames);
  const R = asset.channels === 2 ? new Float32Array(frames) : null;
  const r = asset.recipe;

  // Weapon-specific short, noise-led transients. Asset durations and catalog IDs are preserved.
  const id=asset.assetId;
  const custom=['wpn_saw_blade_launch','wpn_harpoon_fire','wpn_laser_pulse','wpn_orbital_beacon','wpn_emp_pulse','wpn_railgun','wpn_mortar_fire','wpn_flamethrower_ignite','wpn_cryo_jet_burst','wpn_scattergun','wpn_autocannon','wpn_seeker_swarm'].includes(id);
  if(custom){
    let low=0,mid=0,phase=0;
    for(let i=0;i<frames;i++){
      const t=i/SAMPLE_RATE,w=rng()*2-1;low+=.045*(w-low);mid+=.20*(w-mid);
      const air=mid-low,thump=low*3,click=(w-mid)*Math.exp(-t*100);
      const env=Math.min(1,t/.004)*Math.exp(-t*16),f=90+120*Math.exp(-t*28);phase+=2*Math.PI*f*pVar/SAMPLE_RATE;
      const body=Math.sin(phase)*Math.exp(-t*24);
      let s=0;
      if(id==='wpn_saw_blade_launch')s=(air*2.1+thump*.65)*Math.min(1,t/.015)*Math.exp(-t*13)+body*.22+click*.25;
      else if(id==='wpn_harpoon_fire')s=thump*env*1.5+click*.3+air*1.3*Math.exp(-Math.abs(t-.085)*48)+body*.24;
      else if(id==='wpn_laser_pulse')s=air*1.7*env+body*.25;
      else if(id==='wpn_orbital_beacon')s=click*.55+thump*env+air*.4*Math.exp(-Math.abs(t-.055)*65);
      else if(id==='wpn_emp_pulse')s=thump*Math.min(1,t/.016)*Math.exp(-t*10)*2+body*.65;
      else if(id==='wpn_railgun')s=click*.7+thump*env*2+air*Math.exp(-t*18);
      else if(id==='wpn_mortar_fire')s=body*1.2+thump*Math.exp(-t*9)*2+air*Math.exp(-t*22);
      else if(id==='wpn_flamethrower_ignite')s=(thump*1.5+air*.8)*Math.min(1,t/.025)*Math.exp(-t*8);
      else if(id==='wpn_cryo_jet_burst')s=air*2.2*Math.min(1,t/.01)*Math.exp(-t*12)+thump*.3*env;
      else if(id==='wpn_scattergun')s=body*.8+thump*Math.exp(-t*15)*2+click*.7;
      else if(id==='wpn_autocannon')s=body*.8+air*env*1.8+click*.3;
      else s=(thump+air)*Math.min(1,t/.012)*Math.exp(-t*11)+body*.3;
      L[i]=softClip(s,1.35);if(R)R[i]=L[i];
    }
    const channels=R?[L,R]:[L];
    return {channels,peakDbfs:finalizeMaster(channels,asset.targetPeak,{maxCeilHz:2200})};
  }

  // ---------------------------------------------------------------------
  // A. STAGE MUSIC STEMS & FULL MIX (6 STAGES x 5 STEMS = 30 STEREO)
  // ---------------------------------------------------------------------
  if (r === 'mus_stage') {
    const stageNotes = {
      dead_end_drive: [26, 26, 29, 26, 31, 29, 26, 24], // Drop D
      training:       [28, 28, 31, 28, 33, 31, 28, 26], // E
      scrap_city:     [25, 25, 28, 25, 31, 28, 25, 24], // C#
      terminal:       [24, 24, 27, 24, 30, 27, 24, 23], // C
      gridlock:       [27, 27, 30, 27, 33, 30, 27, 26], // D#
      final:          [23, 23, 26, 23, 29, 26, 23, 22]  // B0
    };
    const seq = stageNotes[asset.stageKey] || stageNotes.dead_end_drive;
    const stem = asset.stemKey;
    const hasFound = stem === 'foundation' || stem === 'full_mix';
    const hasTens  = stem === 'tension'    || stem === 'full_mix';
    const hasComb  = stem === 'combat'     || stem === 'full_mix';
    const hasCrit  = stem === 'critical'   || stem === 'full_mix';

    let lp = 0;
    for (let i = 0; i < frames; i++) {
      const t = i / SAMPLE_RATE;
      const norm = t / dur; // 0..1 across 8 bars (32 beats)
      const beatPos = (norm * 32) % 1.0;
      const sixteenthPos = (norm * 128) % 1.0;
      const barStep = Math.floor(norm * 8) % seq.length;
      const fRoot = midiToFreq(seq[barStep]);
      const w = rng() * 2 - 1;
      lp = lp * 0.85 + w * 0.15;

      let sL = 0, sR = 0;

      if (hasFound) {
        // Sub-bass drone + hydraulic kick on every beat
        const sub = Math.sin(2 * Math.PI * fRoot * t) * 0.55;
        const kick = Math.sin(2 * Math.PI * (96 * Math.exp(-beatPos * 14) + fRoot) * (beatPos * 0.5)) * Math.exp(-beatPos * 6.5) * 0.72;
        sL += sub + kick;
        sR += sub + kick;
      }
      if (hasTens) {
        // Syncopated 16th-note industrial arpeggio & wide stereo analog pad
        const fTens = fRoot * 2.0 * (Math.floor(norm * 64) % 2 === 0 ? 1.0 : 1.5);
        const arp = (((fTens * t) % 1.0) * 2 - 1) * Math.exp(-sixteenthPos * 5.0) * 0.34;
        sL += arp * 1.15;
        sR += arp * 0.85;
      }
      if (hasComb) {
        // Ear-safe baritone guitar chugs + damped anvil slams on beats 2 & 4
        const chug = softClip((((fRoot * 2 * t) % 1.0) * 2 - 1) + (((fRoot * 3 * t) % 1.0) * 2 - 1) * 0.6, 2.2) * Math.exp(-sixteenthPos * 4.2) * 0.42;
        const beatIdx = Math.floor(norm * 32) % 4;
        const anvil = (beatIdx === 1 || beatIdx === 3)
          ? (Math.sin(2 * Math.PI * 310 * (beatPos * 0.5) + 1.5 * Math.sin(2 * Math.PI * 520 * (beatPos * 0.5))) + (w - lp) * 0.6) * Math.exp(-beatPos * 11) * 0.55
          : 0;
        sL += chug * 0.9 + anvil * 1.1;
        sR += chug * 1.1 + anvil * 0.9;
      }
      if (hasCrit) {
        // High-urgency tritone alarm pulse & turbine scream
        const fTritone = fRoot * 4 * 1.4142;
        const pulse = Math.sin(2 * Math.PI * fTritone * t) * (0.5 + 0.5 * Math.sin(2 * Math.PI * (8 / dur) * t)) * 0.28;
        sL += pulse * 1.2;
        sR += pulse * 0.8;
      }

      L[i] = softClip(sL, 1.55);
      R[i] = softClip(sR, 1.55);
    }

    const peakDbfs = finalizeMaster([L, R], asset.targetPeak, { isLoop: true, maxCeilHz: 2400 });
    return { channels: [L, R], peakDbfs };
  }

  // ---------------------------------------------------------------------
  // B. FINAL-MINUTE 60.0s STEREO OVERLAY (BATCH 05)
  // ---------------------------------------------------------------------
  if (r === 'mus_final_minute_overlay') {
    const fRoot = midiToFreq(38);    // D2
    const fSub = midiToFreq(26);     // D1
    const fTritone = midiToFreq(44); // Ab2
    let lpNoise = 0, pulsePhase = 0;

    for (let i = 0; i < frames; i++) {
      const t = i / SAMPLE_RATE;
      const norm = t / dur;
      const bpm = 110.0 + 58.0 * Math.pow(norm, 1.15);
      const bps = bpm / 60.0;
      pulsePhase += bps / SAMPLE_RATE;

      const beatPos = pulsePhase % 1.0;
      const offPos = (pulsePhase + 0.5) % 1.0;
      const p2 = Math.max(0, Math.min(1, (t - 15.0) / 15.0));
      const p3 = Math.max(0, Math.min(1, (t - 30.0) / 15.0));
      const p4 = Math.max(0, Math.min(1, (t - 45.0) / 15.0));

      const kick = Math.sin(2 * Math.PI * (105 * Math.exp(-beatPos * 16) + fSub) * (beatPos / bps)) * Math.exp(-beatPos * 6.5) * (0.55 + 0.25 * p4);
      const w = rng() * 2 - 1;
      lpNoise = lpNoise * 0.78 + w * 0.22;
      const hyd = (0.15 + 0.65 * p2) * (Math.sin(2 * Math.PI * (240 + 180 * p4) * (offPos / bps)) * Math.exp(-offPos * 14) * 0.42 + (w - lpNoise) * Math.exp(-offPos * 18) * 0.38);
      const drone = (((fRoot * t) % 1.0) * 2 - 1) * (0.28 + 0.22 * norm) + ((((fTritone + 2.5 * p4) * t) % 1.0) * 2 - 1) * (0.38 * p3);
      const siren = p4 > 0 ? Math.sin(2 * Math.PI * (440 + 220 * p4 + 45 * Math.sin(2 * Math.PI * 6 * t)) * t) * (0.28 * p4) : 0;
      const pan = Math.sin(2 * Math.PI * 2.5 * t) * 0.65 * p4;

      L[i] = softClip((kick + drone + hyd * 1.15 + siren * (1 - pan)) * 1.35, 1.75);
      R[i] = softClip((kick + drone + hyd * 0.85 + siren * (1 + pan)) * 1.35, 1.75);
    }
    const peakDbfs = finalizeMaster([L, R], asset.targetPeak, { abruptEnd: true, maxCeilHz: 4000 });
    return { channels: [L, R], peakDbfs };
  }

  // ---------------------------------------------------------------------
  // C. BOSS OVERLAY, MENUS & RESULTS MUSIC (STEREO)
  // ---------------------------------------------------------------------
  if (r === 'mus_boss_overlay' || r === 'mus_menu' || r === 'mus_victory' || r === 'mus_defeat') {
    let lp = 0;
    for (let i = 0; i < frames; i++) {
      const t = i / SAMPLE_RATE;
      const norm = t / dur;
      const w = rng() * 2 - 1;
      lp = lp * 0.90 + w * 0.10;

      if (r === 'mus_boss_overlay') {
        // Atonal rhythm-independent industrial horror loop
        const swell = 0.55 + 0.45 * Math.sin(2 * Math.PI * (3 / dur) * t);
        const d1 = Math.sin(2 * Math.PI * 36.71 * t + 1.8 * Math.sin(2 * Math.PI * 51.91 * t)) * swell * 0.65;
        const scrape = Math.sin(2 * Math.PI * (195 + 32 * Math.sin(2 * Math.PI * (2 / dur) * t)) * t) * (1 - swell) * 0.35;
        L[i] = softClip(d1 + scrape * 1.2 + lp * 0.4, 1.6);
        R[i] = softClip(d1 + scrape * 0.8 + lp * 0.4, 1.6);
      } else if (r === 'mus_menu') {
        const pulse = Math.sin(2 * Math.PI * 36.71 * t) * 0.55 + Math.sin(2 * Math.PI * 73.42 * t) * (0.3 + 0.2 * Math.sin(2 * Math.PI * (8 / dur) * t));
        L[i] = softClip(pulse + lp * 0.6, 1.5);
        R[i] = softClip(pulse + lp * 0.5, 1.5);
      } else if (r === 'mus_victory') {
        const env = Math.min(1, t / 0.15) * (asset.loop ? 1 : Math.exp(-t * 0.35));
        const chord = Math.sin(2 * Math.PI * 73.42 * t) * 0.5 + Math.sin(2 * Math.PI * 110.0 * t) * 0.45 + Math.sin(2 * Math.PI * 146.83 * t) * 0.4 + Math.sin(2 * Math.PI * 185.0 * t) * 0.3;
        L[i] = softClip(chord * env, 1.5);
        R[i] = softClip(chord * env * 0.95, 1.5);
      } else {
        const fFall = 73.42 * Math.pow(0.72, norm);
        const env = Math.min(1, t / 0.1) * (asset.loop ? 1 : Math.exp(-t * 0.4));
        const drone = Math.sin(2 * Math.PI * fFall * t) * 0.6 + lp * 0.8;
        L[i] = softClip(drone * env, 1.5);
        R[i] = softClip(drone * env, 1.5);
      }
    }
    const peakDbfs = finalizeMaster([L, R], asset.targetPeak, { isLoop: asset.loop, maxCeilHz: 2600 });
    return { channels: [L, R], peakDbfs };
  }

  // ---------------------------------------------------------------------
  // D. 48 MULTI-FAMILY INTEGER-CYCLE ENGINE ASSETS (BATCHES 01 & 02)
  // ---------------------------------------------------------------------
  if (r === 'engine') {
    // Snap fundamental to exact integer cycles over loop duration for zero-click looping
    const cycles = Math.max(1, Math.round((asset.engBaseHz || 30) * dur));
    const f0 = cycles / dur;
    const fam = asset.engFamily || 'muscle';
    const mode = asset.engMode || 'idle_loop';
    let lp = 0;

    for (let i = 0; i < frames; i++) {
      const t = i / SAMPLE_RATE;
      const norm = t / dur;
      const w = rng() * 2 - 1;
      lp = lp * 0.82 + w * 0.18;

      let fInst = f0;
      let env = 1.0;
      if (mode === 'start') {
        fInst = t < 0.25 ? f0 * 0.45 : f0 * (1.45 - 0.45 * Math.min(1, (t - 0.25) / 0.9));
        env = Math.min(1, t / 0.05);
      } else if (mode === 'shutdown') {
        fInst = f0 * Math.max(0.08, 1.0 - norm * 0.92);
        env = Math.max(0, 1.0 - Math.pow(norm, 1.5));
      } else if (mode === 'stall') {
        const sputter = 0.5 + 0.5 * Math.sin(2 * Math.PI * 9 * t);
        fInst = f0 * (1.0 - norm * 0.75) * (0.7 + 0.3 * sputter);
        env = sputter * (1.0 - norm * 0.85);
      } else if (mode === 'crank_loop') {
        env = 0.45 + 0.55 * Math.max(0, Math.sin(2 * Math.PI * (4 / dur) * t));
      }

      const phase = 2 * Math.PI * fInst * t;
      let sig = 0;
      if (fam === 'muscle') {
        // V8 uneven firing pulse + deep exhaust burble
        sig = Math.sin(phase) * 0.65 + Math.sin(2 * phase) * 0.45 + Math.sin(4 * phase) * 0.25 + lp * 0.35;
      } else if (fam === 'diesel') {
        // Heavy low-end knock + turbo whistle
        sig = Math.sin(phase) * 0.75 + Math.sin(3 * phase) * 0.35 + Math.sin(18 * phase) * 0.14 + lp * 0.4;
      } else if (fam === 'sport' || fam === 'light') {
        // Crisp 4/6-cylinder harmonic raspy scream
        sig = Math.sin(phase) * 0.5 + Math.sin(2 * phase) * 0.55 + Math.sin(3 * phase) * 0.4 + Math.sin(5 * phase) * 0.2;
      } else if (fam === 'bike') {
        // Raw twin-cylinder bark
        sig = softClip(Math.sin(phase) * 0.8 + Math.sin(1.5 * phase) * 0.5, 2.2) + lp * 0.3;
      } else {
        // Experimental plasma turbine harmonic whine + sub pulse
        sig = Math.sin(phase) * 0.55 + Math.sin(8 * phase) * 0.32 + Math.sin(12 * phase + Math.sin(2 * phase)) * 0.25;
      }
      L[i] = softClip(sig * env * 1.35, 1.75);
    }

    const peakDbfs = finalizeMaster([L], asset.targetPeak, { isLoop: asset.loop, maxCeilHz: 3200 });
    return { channels: [L], peakDbfs };
  }

  // ---------------------------------------------------------------------
  // E. EVOLVED LAYERS & COMPOSITE SIGNATURES (BATCH 05)
  // ---------------------------------------------------------------------
  if (r.startsWith('evo_')) {
    let lp = 0;
    const isLayer = r.startsWith('evo_layer_');
    for (let i = 0; i < frames; i++) {
      const t = i / SAMPLE_RATE;
      const norm = t / dur;
      const w = rng() * 2 - 1;
      lp = lp * 0.84 + w * 0.16;

      if (r === 'evo_layer_ballistic') {
        L[i] = softClip(Math.sin(2 * Math.PI * (145 * pVar * Math.exp(-t * 16) + 52) * t) * Math.exp(-t * 14) + (w - lp) * Math.exp(-t * 28) * 0.85, 1.75);
      } else if (r === 'evo_layer_explosive') {
        L[i] = softClip(Math.sin(2 * Math.PI * (96 * pVar * Math.exp(-t * 9) + 34) * t) * Math.exp(-t * 7.2) * 1.1 + lp * 2.6 * Math.exp(-t * 6.5), 1.85);
      } else if (r === 'evo_layer_electrical') {
        L[i] = softClip(Math.sin(2 * Math.PI * 120 * t) * Math.exp(-t * 9) * 0.65 + (Math.abs(w) > 0.62 ? (w - lp) * 2.1 : 0) * Math.exp(-t * 8), 1.8);
      } else if (r === 'evo_layer_kinetic') {
        L[i] = softClip(Math.sin(2 * Math.PI * (165 * pVar * Math.exp(-t * 18) + 58) * t) * Math.exp(-t * 11) + Math.sin(2 * Math.PI * 2180 * pVar * t) * Math.exp(-t * 13) * 0.6, 1.75);
      } else if (r === 'evo_layer_cryogenic') {
        L[i] = softClip(Math.sin(2 * Math.PI * 2650 * pVar * t + 2 * Math.sin(2 * Math.PI * 3950 * t)) * Math.exp(-t * 15) * 0.6 + (w - lp) * 1.6 * Math.exp(-t * 7.5), 1.7);
      } else if (r === 'evo_layer_magnetic') {
        const rev = norm < 0.75 ? Math.pow(norm / 0.75, 2.2) : Math.exp(-(norm - 0.75) * 18);
        L[i] = softClip(Math.sin(2 * Math.PI * (95 + 240 * norm * norm) * pVar * t) * rev * 0.9, 1.75);
      } else if (r === 'evo_layer_incendiary') {
        L[i] = softClip(lp * 2.8 * Math.exp(-t * 4.5) + Math.sin(2 * Math.PI * 76 * pVar * t) * Math.exp(-t * 6.5) * 0.75, 1.8);
      } else if (r === 'evo_layer_defensive') {
        const env = Math.min(1, t / 0.025) * Math.exp(-t * 6.5);
        L[i] = softClip((Math.sin(2 * Math.PI * 110 * pVar * t) * 0.65 + Math.sin(2 * Math.PI * 165 * pVar * t) * 0.5) * env * 1.4, 1.7);
      } else {
        // 8 Composite Evolution Signatures
        const impact = Math.sin(2 * Math.PI * (125 * Math.exp(-t * 14) + 36.71) * t) * Math.exp(-t * 5.2) * 1.05;
        const mech = Math.sin(2 * Math.PI * 310 * t + 2.2 * Math.sin(2 * Math.PI * 495 * t)) * Math.exp(-t * 8.5) * 0.65;
        const f3 = r === 'evo_final_verdict_signature' ? midiToFreq(44) : midiToFreq(45);
        const cEnv = Math.min(1, Math.max(0, (t - 0.08) / 0.06)) * Math.exp(-Math.max(0, t - 0.08) * 2.8);
        const chord = (Math.sin(2 * Math.PI * 36.71 * t) * 0.55 + Math.sin(2 * Math.PI * 73.42 * t) * 0.45 + Math.sin(2 * Math.PI * f3 * t) * 0.4) * cEnv;
        L[i] = softClip((impact + mech + chord + lp * Math.exp(-t * 6) * 0.7) * 1.35, 1.85);
      }
    }
    const peakDbfs = finalizeMaster([L], asset.targetPeak, { carveMid: isLayer, maxCeilHz: 4200 });
    return { channels: [L], peakDbfs };
  }

  // ---------------------------------------------------------------------
  // F. ALL REMAINING COMBAT, TELEMETRY, UI, WEATHER & WORLD RECIPES
  // ---------------------------------------------------------------------
  let lp = 0;
  for (let i = 0; i < frames; i++) {
    const t = i / SAMPLE_RATE;
    const norm = t / dur;
    const w = rng() * 2 - 1;
    lp = lp * 0.86 + w * 0.14;
    let s = 0;

    if (r === 'weather_loop') {
      const mod = 0.7 + 0.3 * Math.sin(2 * Math.PI * (2 / dur) * t);
      L[i] = lp * 1.8 * mod + (w - lp) * 0.35;
      if (R) R[i] = lp * 1.8 * (1.4 - mod) + (rng() * 2 - 1 - lp) * 0.35;
      continue;
    } else if (r === 'thunder') {
      const env = Math.min(1, t / 0.06) * Math.exp(-t * 0.85);
      s = (lp * 3.2 + Math.sin(2 * Math.PI * (42 + 18 * Math.sin(2 * Math.PI * 3 * t)) * t) * 0.6) * env;
    } else if (r === 'wpn_ballistic') {
      s = Math.sin(2 * Math.PI * (220 * pVar * Math.exp(-t * 24) + 58) * t) * Math.exp(-t * 18) + (w - lp) * Math.exp(-t * 22) * 1.1;
    } else if (r === 'wpn_rocket' || r === 'nitro') {
      s = lp * 2.5 * Math.min(1, t / 0.04) * Math.exp(-t * 3.5) + Math.sin(2 * Math.PI * 110 * pVar * t) * Math.exp(-t * 5) * 0.5;
    } else if (r === 'nitro_loop' || r === 'fire_loop') {
      s = lp * 2.4 + (w - lp) * (Math.abs(w) > 0.75 ? 0.9 : 0.15);
    } else if (r === 'tire_loop' || r === 'gravel_loop') {
      s = lp * 1.9 + (r === 'gravel_loop' && Math.abs(w) > 0.72 ? (w - lp) * 1.2 : 0);
    } else if (r === 'skid') {
      const env = Math.sin(Math.PI * Math.min(1, norm));
      s = (Math.sin(2 * Math.PI * (1480 * pVar + 180 * Math.sin(2 * Math.PI * 14 * t)) * t) * 0.65 + (w - lp) * 0.5) * env;
    } else if (r === 'pneumatic') {
      s = (w - lp) * 1.8 * Math.exp(-t * 9) + Math.sin(2 * Math.PI * (920 * pVar) * t) * Math.exp(-t * 14) * 0.35;
    } else if (r === 'mech_clank') {
      s = Math.sin(2 * Math.PI * 420 * pVar * t + 1.8 * Math.sin(2 * Math.PI * 690 * t)) * Math.exp(-t * 18) + (w - lp) * Math.exp(-t * 24) * 0.6;
    } else if (r === 'rattle_loop' || r === 'scrape_loop') {
      const mod = Math.sin(2 * Math.PI * (16 / dur) * t);
      s = Math.sin(2 * Math.PI * (340 + 140 * mod) * t) * 0.45 + (w - lp) * (0.4 + 0.4 * mod);
    } else if (r === 'impact_light' || r === 'ricochet') {
      const f = r === 'ricochet' ? (1900 - 1100 * norm) * pVar : 980 * pVar;
      s = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 22) * 0.75 + (w - lp) * Math.exp(-t * 28) * 0.6;
    } else if (r === 'impact_med' || r === 'impact_heavy') {
      const subF = r === 'impact_heavy' ? 110 : 165;
      s = Math.sin(2 * Math.PI * (subF * pVar * Math.exp(-t * 14) + 38) * t) * Math.exp(-t * 9) * 1.1 + lp * 2.0 * Math.exp(-t * 12);
    } else if (r === 'explosion' || r === 'explosion_large' || r === 'destruction' || r === 'destruction_large') {
      const decay = r.includes('large') ? 2.4 : 4.2;
      s = Math.sin(2 * Math.PI * (88 * pVar * Math.exp(-t * 8) + 30) * t) * Math.exp(-t * decay) * 1.15 + lp * 2.9 * Math.exp(-t * (decay * 0.9));
    } else if (r === 'glass' || r === 'debris' || r === 'drip' || r === 'splash') {
      s = (w - lp) * 1.8 * Math.exp(-t * 12) + Math.sin(2 * Math.PI * (1850 * pVar * (1 - norm * 0.4)) * t) * Math.exp(-t * 15) * 0.5;
    } else if (r === 'electric') {
      s = Math.sin(2 * Math.PI * 120 * t) * 0.4 + (Math.abs(w) > 0.65 ? (w - lp) * 2.2 : 0) * (asset.loop ? 1 : Math.exp(-t * 8));
    } else if (r === 'wpn_railgun' || r === 'wpn_laser' || r === 'wpn_emp') {
      const fSweep = (1600 * Math.exp(-t * 8) + 95) * pVar;
      s = Math.sin(2 * Math.PI * fSweep * t) * (asset.loop ? 0.65 : Math.exp(-t * 6)) + (w - lp) * 0.4 * (asset.loop ? 0.5 : Math.exp(-t * 10));
    } else if (r === 'wpn_saw' || r === 'wpn_spinup') {
      const fSaw = r === 'wpn_spinup' ? (240 + 960 * norm) * pVar : 880 * pVar;
      s = (((fSaw * t) % 1.0) * 2 - 1) * (asset.loop ? 0.65 : Math.sin(Math.PI * Math.min(1, norm)));
    } else if (r === 'wpn_cryo' || r === 'wpn_acid' || r === 'wpn_fire') {
      s = (w - lp) * 1.9 * (asset.loop ? 0.8 : Math.exp(-t * 5.5)) + lp * 1.4 * (asset.loop ? 0.7 : Math.exp(-t * 4.5));
    } else if (r === 'wpn_mortar' || r === 'flyby') {
      const doppler = Math.exp(-Math.pow((norm - 0.5) * 4, 2));
      s = lp * 2.2 * doppler + Math.sin(2 * Math.PI * (520 * (1.3 - 0.6 * norm)) * t) * doppler * 0.65;
    } else if (r === 'horn' || r === 'telegraph' || r === 'alarm' || r === 'alarm_loop' || r === 'fuse_loop' || r === 'boss_shift') {
      const mod = r === 'fuse_loop' ? (280 + 750 * norm) : (r === 'alarm' || r === 'alarm_loop' ? (660 + 220 * Math.sign(Math.sin(2 * Math.PI * 6 * t))) : 220 * pVar);
      const env = asset.loop ? 0.75 : Math.min(1, t / 0.03) * Math.exp(-t * 1.8);
      s = (Math.sin(2 * Math.PI * mod * t) * 0.6 + Math.sin(2 * Math.PI * (mod * 1.498) * t) * 0.45) * env;
    } else if (r === 'pickup_xp' || r === 'level_up') {
      const f1 = (r === 'level_up' ? 440 : 660) * pVar;
      const f2 = norm > 0.45 ? f1 * 1.5 : f1;
      const env = Math.min(1, t / 0.015) * Math.exp(-t * (r === 'level_up' ? 2.6 : 11));
      s = (Math.sin(2 * Math.PI * f2 * t) * 0.7 + Math.sin(2 * Math.PI * (f2 * 2) * t) * 0.25) * env;
    } else {
      // ui_tone
      const fUi = 840 * pVar;
      s = Math.sin(2 * Math.PI * fUi * t) * Math.exp(-t * 28) * 0.7 + (w - lp) * Math.exp(-t * 45) * 0.4;
    }

    L[i] = softClip(s * 1.35, 1.75);
  }

  const outChannels = R ? [L, R] : [L];
  const peakDbfs = finalizeMaster(outChannels, asset.targetPeak, { isLoop: asset.loop, maxCeilHz: 3800 });
  return { channels: outChannels, peakDbfs };
}
export {synthesizeAsset,hashStr,makeRng};
