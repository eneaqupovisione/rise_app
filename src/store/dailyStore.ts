import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type DailyNumericKey =
  | 'water' | 'junkFood' | 'fruit' | 'vegetables' | 'sleep'
  | 'pages' | 'meditations' | 'screenTime'
  | 'prove' | 'snooze' | 'fap'
  | 'mancia' | 'premio' | 'benzina' | 'locali' | 'danni' | 'acquisti';

interface DailyState {
  // Energy
  water:      number;  // 1 = 200 ml
  junkFood:   number;
  fruit:      number;
  vegetables: number;
  sleep:      number;  // hours — default 8

  // Zen
  pages:       number;  // 1 = 10 pages
  meditations: number;  // 1 = 5 min
  mobility:    boolean;
  screenTime:  number;  // 1 = 30 min

  // Spirit
  prove:  number;  // 0+
  snooze: number;  // 0+
  fap:    number;  // 0+
  vibe:   number;  // 1–3

  // Gold accumulators (per-unit effect shown in legend)
  mancia:   number;  // +5
  premio:   number;  // +50
  benzina:  number;  // −10
  locali:   number;  // −20
  danni:    number;  // −5
  acquisti: number;  // −25

  // Actions
  inc: (key: DailyNumericKey) => void;
  dec: (key: DailyNumericKey) => void;
  setVibe: (v: number) => void;
  toggleMobility: () => void;
}

export function getIncome(): number {
  return new Date().getDay() === 1 ? 0 : 100; // 0 on Mondays
}

export function getDelta(
  s: Pick<DailyState, 'mancia' | 'premio' | 'benzina' | 'locali' | 'danni' | 'acquisti'>
): number {
  return (
    getIncome()
    + s.mancia   *  5
    + s.premio   * 50
    - s.benzina  * 10
    - s.locali   * 20
    - s.danni    *  5
    - s.acquisti * 25
  );
}

// ─── Energy scoring ───────────────────────────────────────────────────────

export function getWaterScore(units: number): number {
  if (units <= 0) return 0;
  if (units <= 5) return units;                     // 0–1L:   1 pt/unit  → max 5
  if (units <= 8) return 6 + (units - 5);           // 1L–1.6L: +1 bonus, 1 pt/unit → max 9
  if (units < 10) return 10 + (units - 8);          // 1.6L–2L: +1 bonus, 1 pt/unit → max 11
  return 15;                                        // 2L+:   optimal zone → 15
}

// 0→−1  1→0  2→+2  3→+6  4→+8  5+→+10
export function getVegFruitScore(portions: number): number {
  if (portions <= 0) return -1;
  if (portions === 1) return 0;
  if (portions === 2) return 2;
  if (portions === 3) return 6;
  if (portions === 4) return 8;
  return 10;
}

// triangular penalty: −(n×(n+1)/2)
export function getJunkPenalty(portions: number): number {
  return -(portions * (portions + 1) / 2);
}

export function getSleepMultiplier(hours: number): number {
  const MAP: Record<number, number> = {
    0: 0.30, 1: 0.30, 2: 0.30,
    3: 0.40, 4: 0.50, 5: 0.62,
    6: 0.75, 7: 0.88, 8: 1.00,
    9: 0.95, 10: 0.88, 11: 0.78,
  };
  return MAP[hours] ?? 0.65; // 12h+ → 0.65
}

export interface EnergyResult {
  waterPts: number;
  fruitPts: number;
  vegPts:   number;
  junkPts:  number;
  sub:      number;
  mult:     number;
  pct:      number;
  crossPct: number;
  finalPct: number;
  label:    string;
  color:    string;
}

export function getEnergyResult(s: {
  water: number; fruit: number; vegetables: number; junkFood: number; sleep: number;
}): EnergyResult {
  const waterPts = getWaterScore(s.water);
  const fruitPts = getVegFruitScore(s.fruit);
  const vegPts   = getVegFruitScore(s.vegetables);
  const junkPts  = getJunkPenalty(s.junkFood);
  const sub      = waterPts + fruitPts + vegPts + junkPts;
  const mult     = getSleepMultiplier(s.sleep);
  const pct      = Math.round(Math.max(0, Math.min(100, (sub * mult / 35) * 100)));

  let label: string;
  let color: string;
  if (pct === 100)       { label = 'Overcharged'; color = '#c8a96e'; }
  else if (pct >= 81)    { label = 'High';        color = '#22c55e'; }
  else if (pct >= 61)    { label = 'Charged';     color = '#5cb87a'; }
  else if (pct >= 41)    { label = 'Stable';      color = '#c8a96e'; }
  else if (pct >= 21)    { label = 'Low';         color = '#e05c5c'; }
  else                   { label = 'Depleted';    color = '#ef4444'; }

  return { waterPts, fruitPts, vegPts, junkPts, sub, mult, pct, crossPct: 0, finalPct: pct, label, color };
}

// ─── Zen / Peace scoring ──────────────────────────────────────────────────

// 0→0, 1→4, 2→7, 3→9, 4+→9+2*(n-3) — no cap
export function getPagesScore(units: number): number {
  if (units <= 0) return 0;
  if (units === 1) return 4;
  if (units === 2) return 7;
  if (units === 3) return 9;
  return 9 + 2 * (units - 3);
}

// 0→−1, 1→5, 2→9, 3→12, 4→15, 5→17, 6→20, 7→22, 8→24, 9→26, 10→28, 11→29, 12+→31
const MED_SCORES = [-1, 5, 9, 12, 15, 17, 20, 22, 24, 26, 28, 29, 31] as const;
export function getMeditationScore(units: number): number {
  if (units <= 0) return -1;
  if (units >= MED_SCORES.length - 1) return 31;
  return MED_SCORES[units];
}

// neutral at 4 units (2h); triangular penalty above, triangular bonus below
export function getScreenTimeScore(units: number): number {
  const d   = units - 4;
  const abs = Math.abs(d);
  const tri = (abs * (abs + 1)) / 2;
  return d <= 0 ? tri : -tri;
}

export interface PeaceResult {
  pagesPts:      number;
  meditationPts: number;
  mobilityPts:   number;
  screenTimePts: number;
  score:         number;
  crossPts:      number;
  finalScore:    number;
  label:         string;
  color:         string;
}

export function getPeaceResult(s: {
  pages: number; meditations: number; mobility: boolean; screenTime: number;
}): PeaceResult {
  const pagesPts      = getPagesScore(s.pages);
  const meditationPts = getMeditationScore(s.meditations);
  const mobilityPts   = s.mobility ? 12 : 0;
  const screenTimePts = getScreenTimeScore(s.screenTime);
  const score         = pagesPts + meditationPts + mobilityPts + screenTimePts;

  let label: string;
  let color: string;
  if (score >= 25)       { label = 'Centered'; color = '#a87fc9'; }
  else if (score >= 15)  { label = 'Calm';     color = '#5c8fe0'; }
  else if (score >= 7)   { label = 'Neutral';  color = '#c8a96e'; }
  else if (score >= 0)   { label = 'Restless'; color = '#e08c5c'; }
  else                   { label = 'Chaotic';  color = '#e05c5c'; }

  return { pagesPts, meditationPts, mobilityPts, screenTimePts, score, crossPts: 0, finalScore: score, label, color };
}

// ─── Spirit scoring ───────────────────────────────────────────────────────

// 0→0, 1→5, 2→11, 3→18, 4→26 — no cap: n*(n+9)/2
export function getProveScore(n: number): number {
  return Math.round(n * (n + 9) / 2);
}

// 0→+5, 1→-5, 2→-17, 3→-32, 4→-50, 5+→extension
const SNOOZE_SCORES = [5, -5, -17, -32, -50] as const;
export function getSnoozeScore(n: number): number {
  if (n < SNOOZE_SCORES.length) return SNOOZE_SCORES[n];
  const d = n - 4;
  return -50 - Math.round(d * (d + 17) / 2);
}

// 0→+5, 1→-15, 2→-35, 3→-60: -(5n*(n+5)/2) for n≥1
export function getFapScore(n: number): number {
  if (n <= 0) return 5;
  return -Math.round(5 * n * (n + 5) / 2);
}

// 0→-3, 1→0, 2→+5, 3→+12
const VIBE_SCORES = [-3, 0, 5, 12] as const;
export function getVibeScore(vibe: number): number {
  return VIBE_SCORES[Math.min(3, Math.max(0, vibe))];
}

export interface SpiritResult {
  provePts:   number;
  snoozePts:  number;
  fapPts:     number;
  vibePts:    number;
  score:      number;
  crossPts:   number;
  finalScore: number;
  label:      string;
  color:      string;
}

export function getSpiritResult(s: {
  prove: number; snooze: number; fap: number; vibe: number;
}): SpiritResult {
  const provePts  = getProveScore(s.prove);
  const snoozePts = getSnoozeScore(s.snooze);
  const fapPts    = getFapScore(s.fap);
  const vibePts   = getVibeScore(s.vibe);
  const score     = provePts + snoozePts + fapPts + vibePts;

  let label: string;
  let color: string;
  if (score >= 25)      { label = 'Blazing';  color = '#e07c3a'; }
  else if (score >= 10) { label = 'Ignited';  color = '#c8a96e'; }
  else if (score >= 0)  { label = 'Steady';   color = '#5c8fe0'; }
  else if (score >= -15){ label = 'Drained';  color = '#e05c5c'; }
  else                  { label = 'Shattered'; color = '#ef4444'; }

  return { provePts, snoozePts, fapPts, vibePts, score, crossPts: 0, finalScore: score, label, color };
}

// ─── Combined results with cross effects ──────────────────────────────────

export function getDailyResults(s: {
  water: number; fruit: number; vegetables: number; junkFood: number; sleep: number;
  pages: number; meditations: number; mobility: boolean; screenTime: number;
  prove: number; snooze: number; fap: number; vibe: number;
}): { energy: EnergyResult; peace: PeaceResult; spirit: SpiritResult } {
  const e  = getEnergyResult(s);
  const p  = getPeaceResult(s);
  const sp = getSpiritResult(s);

  // Meditation floor on vibe (before vibe→energy effect)
  let ev = s.vibe;
  if (s.meditations >= 1 && ev < 1) ev = 1;
  if (s.meditations >= 2 && ev < 2) ev = 2;

  // Energy → Spirit & Zen  (triangular above 70%, ceil-based tiers)
  let eCross = 0;
  if (e.pct > 70) {
    const tiers = Math.min(6, Math.ceil((e.pct - 70) / 5));
    eCross = (tiers * (tiers + 1)) / 2;
  }

  // Zen → Energy & Spirit  (floor((score-10)/3) per ogni 3 pt sopra 10)
  const zOver = p.score > 10 ? Math.floor((p.score - 10) / 3) : 0;

  // Spirit → Energy & Zen
  let sCrossEnergy = 0;
  let sCrossZen    = 0;
  if (sp.score > 15) {
    const over15 = sp.score - 15;
    sCrossEnergy = over15;
    sCrossZen    = Math.floor(over15 / 3);
  } else if (sp.score < 0) {
    const noFap = sp.score - sp.fapPts; // escludi contributo fap
    if (noFap < 0) {
      const malus  = Math.max(-10, noFap);
      sCrossEnergy = malus;
      sCrossZen    = malus;
    }
  }

  // Direct effects on energy: fap (−3%/ep) + vibe
  const fapMalus = -3 * s.fap;
  const VIBE_E   = [-3, 0, 1, 4] as const;
  const vibeE    = VIBE_E[Math.min(3, Math.max(0, ev))];

  // Totals
  const energyCross = zOver + sCrossEnergy + fapMalus + vibeE;
  const finalPct    = Math.round(Math.max(0, Math.min(100, e.pct + energyCross)));

  const peaceCross = eCross + sCrossZen;
  const zenFinal   = p.score + peaceCross;

  const spiritCross = eCross + zOver;
  const spFinal     = sp.score + spiritCross;

  const eLC = finalPct === 100 ? { label: 'Overcharged', color: '#c8a96e' }
    : finalPct >= 81 ? { label: 'High',      color: '#22c55e' }
    : finalPct >= 61 ? { label: 'Charged',   color: '#5cb87a' }
    : finalPct >= 41 ? { label: 'Stable',    color: '#c8a96e' }
    : finalPct >= 21 ? { label: 'Low',       color: '#e05c5c' }
    :                  { label: 'Depleted',  color: '#ef4444' };

  const pLC = zenFinal >= 25 ? { label: 'Centered', color: '#a87fc9' }
    : zenFinal >= 15 ? { label: 'Calm',     color: '#5c8fe0' }
    : zenFinal >= 7  ? { label: 'Neutral',  color: '#c8a96e' }
    : zenFinal >= 0  ? { label: 'Restless', color: '#e08c5c' }
    :                  { label: 'Chaotic',  color: '#e05c5c' };

  const spLC = spFinal >= 25 ? { label: 'Blazing',   color: '#e07c3a' }
    : spFinal >= 10 ? { label: 'Ignited',   color: '#c8a96e' }
    : spFinal >= 0  ? { label: 'Steady',    color: '#5c8fe0' }
    : spFinal >= -15? { label: 'Drained',   color: '#e05c5c' }
    :                 { label: 'Shattered', color: '#ef4444' };

  return {
    energy: { ...e,  crossPct: energyCross, finalPct,               ...eLC  },
    peace:  { ...p,  crossPts: peaceCross,  finalScore: zenFinal,   ...pLC  },
    spirit: { ...sp, crossPts: spiritCross, finalScore: spFinal,    ...spLC },
  };
}

export const useDailyStore = create<DailyState>()(
  persist(
    (set) => ({
      water: 0, junkFood: 0, fruit: 0, vegetables: 0, sleep: 8,
      pages: 0, meditations: 0, mobility: false, screenTime: 6, // default 3h
      prove: 0, snooze: 0, fap: 0, vibe: 1,
      mancia: 0, premio: 0, benzina: 0, locali: 0, danni: 0, acquisti: 0,

      inc: (key) => set((s) => ({ [key]: (s[key] as number) + 1 })),
      dec: (key) => set((s) => ({ [key]: Math.max(0, (s[key] as number) - 1) })),
      setVibe: (v) => set({ vibe: Math.min(3, Math.max(0, v)) }),
      toggleMobility: () => set((s) => ({ mobility: !s.mobility })),
    }),
    {
      name: 'rise-daily',
      storage: createJSONStorage(() => AsyncStorage),
      merge: (persisted: any, current) => ({
        ...current,
        ...persisted,
        sleep:       persisted?.sleep       ?? 8, // default 8h
        vibe:        persisted?.vibe        ?? 1,
        screenTime:  persisted?.screenTime  ?? 6, // default 3h
      }),
    }
  )
);
