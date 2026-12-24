import type { L10n } from './types';

/** Community + workshop directory. Shapes match what the Supabase tables will return. */
export type Outcome = 'ok' | 'partial' | 'bad';
export interface Workshop {
  id: string; name: L10n; area: L10n; city: string;
  /** Position on the schematic map, 0–100 on each axis. Real coordinates come with the maps integration. */
  x: number; y: number; distKm: number;
  rating: number; reviewCount: number; costLevel: 1 | 2 | 3; casesCount: number; verified: boolean;
  makes: string[]; specs: string[]; phone: string; hours: L10n;
}
export interface RepairCase {
  id: string; problem: string; title: L10n; car: string; km: number; workshopId: string | null;
  costSar: number; outcome: Outcome; recurrence: L10n; evidence: 1 | 2 | 3; evidenceText: L10n;
  helpful: number; date: string; author: string; downtimeDays: number;
}
export interface Problem { key: string; title: L10n; car?: string; keywords: string[]; causes: { label: L10n; pct: number }[] }
export interface Review { id: string; workshopId: string; author: string; date: string; stars: number; text: string; verified: boolean }

/** Lower-case, strip Arabic diacritics/variants and Eastern digits so EN and AR queries match keywords. */
export function normalizeQuery(s: string): string {
  return s.toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/\s+/g, ' ').trim();
}

/** Best-matching problems for a free-text symptom description, most keyword hits first. */
export function matchProblems(query: string, problems: Problem[]): Problem[] {
  const q = normalizeQuery(query);
  if (!q) return [];
  return problems
    .map((p) => ({ p, score: p.keywords.filter((k) => q.includes(normalizeQuery(k))).length + (normalizeQuery(p.title.en).includes(q) || normalizeQuery(p.title.ar).includes(q) ? 2 : 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}

export const median = (xs: number[]) => { if (!xs.length) return 0; const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };

/** Headline numbers for a problem: how often it was fixed and what a successful fix costs. */
export function caseStats(cases: RepairCase[]) {
  const ok = cases.filter((c) => c.outcome === 'ok');
  const costs = ok.map((c) => c.costSar);
  return {
    count: cases.length,
    resolvedPct: cases.length ? Math.round((100 * ok.length) / cases.length) : 0,
    medianSar: median(costs), minSar: costs.length ? Math.min(...costs) : 0, maxSar: costs.length ? Math.max(...costs) : 0,
    failedSpendSar: cases.filter((c) => c.outcome === 'bad').reduce((a, c) => a + c.costSar, 0),
  };
}

/** Rank cases: resolved first, then stronger evidence, then most helpful. */
export function rankCases(cases: RepairCase[]): RepairCase[] {
  const o = { ok: 0, partial: 1, bad: 2 } as const;
  return [...cases].sort((a, b) => o[a.outcome] - o[b.outcome] || b.evidence - a.evidence || b.helpful - a.helpful);
}

export interface WorkshopFilter { make?: string; spec?: string; minRating?: number; maxCost?: 1 | 2 | 3; verifiedOnly?: boolean; sort?: 'distance' | 'rating' | 'cost' }
export function filterWorkshops(ws: Workshop[], f: WorkshopFilter): Workshop[] {
  const out = ws.filter((w) => (!f.make || w.makes.includes(f.make) || w.makes.includes('All makes'))
    && (!f.spec || w.specs.includes(f.spec)) && (!f.minRating || w.rating >= f.minRating)
    && (!f.maxCost || w.costLevel <= f.maxCost) && (!f.verifiedOnly || w.verified));
  const by = f.sort ?? 'distance';
  return out.sort((a, b) => (by === 'rating' ? b.rating - a.rating : by === 'cost' ? a.costLevel - b.costLevel || a.distKm - b.distKm : a.distKm - b.distKm));
}

/** Price range per workshop for a set of cases (successful fixes only). */
export function priceByWorkshop(cases: RepairCase[]) {
  const groups = new Map<string, number[]>();
  for (const c of cases) if (c.workshopId && c.outcome === 'ok') groups.set(c.workshopId, [...(groups.get(c.workshopId) ?? []), c.costSar]);
  return [...groups.entries()].map(([workshopId, xs]) => ({ workshopId, n: xs.length, min: Math.min(...xs), median: median(xs), max: Math.max(...xs) })).sort((a, b) => a.median - b.median);
}

/** Average stars, counting the sample/base rating as `baseCount` reviews so a few new reviews move it realistically. */
export function blendRating(base: number, baseCount: number, extra: number[]): { rating: number; count: number } {
  const count = baseCount + extra.length;
  if (!count) return { rating: 0, count: 0 };
  return { rating: Math.round(((base * baseCount + extra.reduce((a, b) => a + b, 0)) / count) * 10) / 10, count };
}
