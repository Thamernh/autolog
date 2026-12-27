import { describe, expect, it } from 'vitest';
import { blendRating, caseStats, filterWorkshops, matchProblems, median, normalizeQuery, priceByWorkshop, rankCases, type Problem, type RepairCase, type Workshop } from '../src';

const problems: Problem[] = [
  { key: 'rattle', title: { en: 'Cold-start rattle', ar: 'طقطقة التشغيل البارد' }, keywords: ['rattle', 'cold start', 'طقطقة', 'تشغيل بارد'], causes: [] },
  { key: 'ac', title: { en: 'A/C blowing warm', ar: 'المكيف يطلع حار' }, keywords: ['ac', 'a/c', 'warm air', 'مكيف', 'حار'], causes: [] },
];
const c = (p: Partial<RepairCase>): RepairCase => ({ id: 'x', problem: 'rattle', title: { en: '', ar: '' }, car: '', km: 0, workshopId: 'w1', costSar: 1000, outcome: 'ok', recurrence: { en: '', ar: '' }, evidence: 2, evidenceText: { en: '', ar: '' }, helpful: 0, date: '2026-01-01', author: 'A', downtimeDays: 0, ...p });
const w = (p: Partial<Workshop>): Workshop => ({ id: 'w', name: { en: '', ar: '' }, area: { en: '', ar: '' }, city: 'Riyadh', x: 0, y: 0, distKm: 1, rating: 4, reviewCount: 10, costLevel: 2, casesCount: 0, verified: true, makes: ['Ford'], specs: ['engine'], phone: '', hours: { en: '', ar: '' }, ...p });

describe('matchProblems', () => {
  it('matches English and Saudi Arabic symptoms', () => {
    expect(matchProblems('Rattle on cold start every morning', problems)[0].key).toBe('rattle');
    expect(matchProblems('المكيف يطلع هوا حار', problems)[0].key).toBe('ac');
    expect(matchProblems('فيه طقطقه بالمكينة', problems)[0].key).toBe('rattle'); // ة/ه variant
  });
  it('returns nothing for unrelated or empty text', () => {
    expect(matchProblems('', problems)).toEqual([]);
    expect(matchProblems('windscreen chip', problems)).toEqual([]);
  });
  it('normalizes digits and diacritics', () => expect(normalizeQuery('  طَقْطَقة ١٢٣ ')).toBe('طقطقه 123'));
});

describe('caseStats and ranking', () => {
  const cases = [c({ costSar: 4200 }), c({ costSar: 5100 }), c({ costSar: 4650 }), c({ costSar: 2800, outcome: 'partial' }), c({ costSar: 300, outcome: 'bad' }), c({ costSar: 450, outcome: 'bad' })];
  it('computes resolved share and successful-fix price range', () => {
    expect(caseStats(cases)).toEqual({ count: 6, resolvedPct: 50, medianSar: 4650, minSar: 4200, maxSar: 5100, failedSpendSar: 750 });
  });
  it('ranks resolved, then evidence, then helpful votes', () => {
    const r = rankCases([c({ id: 'bad', outcome: 'bad' }), c({ id: 'ok-weak', evidence: 1, helpful: 50 }), c({ id: 'ok-strong', evidence: 3, helpful: 1 })]);
    expect(r.map((x) => x.id)).toEqual(['ok-strong', 'ok-weak', 'bad']);
  });
  it('median handles even counts', () => expect(median([1, 3, 2, 10])).toBe(3));
  it('groups prices by workshop', () => {
    expect(priceByWorkshop([c({ workshopId: 'a', costSar: 100 }), c({ workshopId: 'a', costSar: 300 }), c({ workshopId: 'b', costSar: 50 }), c({ workshopId: null }), c({ workshopId: 'b', outcome: 'bad', costSar: 9 })]))
      .toEqual([{ workshopId: 'b', n: 1, min: 50, median: 50, max: 50 }, { workshopId: 'a', n: 2, min: 100, median: 200, max: 300 }]);
  });
});

describe('filterWorkshops', () => {
  const ws = [w({ id: 'far', distKm: 9, rating: 4.8 }), w({ id: 'near', distKm: 2, rating: 4.2, costLevel: 1 }), w({ id: 'toyota', makes: ['Toyota'], distKm: 1 }), w({ id: 'any', makes: ['All makes'], specs: ['tyres'], distKm: 5, verified: false })];
  it('filters by make, keeping all-makes shops', () => expect(filterWorkshops(ws, { make: 'Ford' }).map((x) => x.id)).toEqual(['near', 'any', 'far']));
  it('sorts by rating and applies rating/verified filters', () => {
    expect(filterWorkshops(ws, { sort: 'rating', minRating: 4.5 }).map((x) => x.id)).toEqual(['far']);
    expect(filterWorkshops(ws, { verifiedOnly: true, spec: 'tyres' })).toEqual([]);
  });
});

describe('blendRating', () => {
  it('weights the base rating by its review count', () => expect(blendRating(4.5, 9, [1])).toEqual({ rating: 4.2, count: 10 }));
});
