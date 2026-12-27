import type { Category, Extraction, L10n } from './types';
import { addDays } from './dates';

/**
 * Offline, rule-based extractor for English and Saudi-dialect Arabic.
 * Production uses the LLM extractor (supabase/functions/voice-extract); this runs
 * on-device as a fallback when offline and as a cross-check for the LLM output.
 */
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const WORD_NUM: Record<string, number> = {
  one: 1, a: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, ten: 10, fifteen: 15, twenty: 20,
  'واحد': 1, 'اثنين': 2, 'ثلاث': 3, 'ثلاثة': 3, 'ثلاثه': 3, 'خمس': 5, 'خمسة': 5, 'خمسه': 5, 'سبعة': 7, 'سبعه': 7, 'عشر': 10, 'عشرة': 10, 'عشره': 10, 'عشرين': 20,
};

const CATS: [Category, RegExp, L10n][] = [
  ['battery', /battery|بطارية|بطاريه/, { en: 'Battery replacement', ar: 'تغيير البطارية' }],
  ['fluids', /transmission|gearbox|coolant|radiator|زيت (?:ال)?قير|القير|رديتر|ماء الرديتر|سائل/, { en: 'Transmission / coolant service', ar: 'صيانة القير والسوائل' }],
  ['oil', /\boil\b|زيت/, { en: 'Oil & filter change', ar: 'تغيير الزيت والفلتر' }],
  ['brakes', /brake|فحمات|فرامل|بريك/, { en: 'Brake service', ar: 'صيانة الفرامل' }],
  ['tyres', /tyre|tire|كفرات|كفر|إطار|اطار/, { en: 'Tyre replacement', ar: 'تغيير الكفرات' }],
  ['ac', /\ba\/?c\b(?!\s?delco)|air ?con|مكيف|كمبروسر|فريون/, { en: 'A/C service', ar: 'صيانة المكيف' }],
  ['suspension', /suspension|shock absorber|shocks|control arm|alignment|مساعدات|مقصات|تعليق|ميزان(?:يه|ية)?|ترصيص/, { en: 'Suspension work', ar: 'صيانة نظام التعليق' }],
  ['engine', /spark plugs?|engine|timing (?:belt|chain)|بواجي|سير (?:ال)?مكينه|جنزير|مكينه/, { en: 'Engine work', ar: 'صيانة المكينة' }],
];

const BRANDS: [RegExp, string][] = [
  [/ac ?delco|اي ?سي ?ديلكو/, 'ACDelco'], [/mobil ?1|mobil one|موبيل ?ون|موبيل/, 'Mobil 1'], [/castrol|كاسترول/, 'Castrol'],
  [/varta|فارتا/, 'Varta'], [/bosch|بوش/, 'Bosch'], [/motorcraft|موتوركرافت/, 'Motorcraft'], [/brembo|بريمبو/, 'Brembo'],
  [/michelin|ميشلان/, 'Michelin'], [/bfgoodrich/, 'BFGoodrich'], [/amaron|امارون/, 'Amaron'], [/shell|شل\b/, 'Shell'],
  [/total|توتال/, 'TotalEnergies'], [/petromin|بترومين/, 'Petromin'], [/toyota genuine|تويوتا اصلي|وكاله/, 'Genuine (dealer)'],
];

const n = (x: string) => {
  const v = parseFloat(x.replace(/,/g, ''));
  return Number.isNaN(v) ? WORD_NUM[x] : v;
};

export function normalise(raw: string): string {
  return raw
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/[،٬]/g, ',')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase();
}

export function parseUtterance(raw: string, today: string, currentKm?: number): Extraction {
  const s = normalise(raw);
  const out: Extraction = { intent: 'unknown', serviceDate: today };

  if (/yesterday|امس/.test(s)) out.serviceDate = addDays(today, -1);

  for (const [cat, re, title] of CATS) {
    if (re.test(s)) { out.category = cat; out.title = title; break; }
  }

  const km = s.match(/(\d[\d,.]*)\s*(k\b|km\b|kms\b|kilomet|كم\b|كيلو)/);
  const kmAr = s.match(/(\d[\d,.]*)\s*(?:الف)/);
  if (km) { let v = n(km[1]); if (v < 1000) v *= 1000; out.odometerKm = Math.round(v); }
  else if (kmAr) out.odometerKm = Math.round(n(kmAr[1]) * 1000);

  const cost = s.match(/(\d[\d,]*)\s*(?:riyals?|sar|ريال|ر\.س)/) || s.match(/(?:sar|ريال)\s*(\d[\d,]*)/);
  if (cost) out.costSar = n(cost[1]);

  for (const [re, name] of BRANDS) if (re.test(s)) { out.brand = name; break; }

  const g = s.match(/(\d{1,2})\s*w\s*-?\s*(\d{2})/);
  if (g) out.grade = `${g[1]}W-${g[2]}`;
  else if (/خمسه? ثلاثين/.test(s)) out.grade = '5W-30';
  else if (/خمسه? عشرين/.test(s)) out.grade = '5W-20';
  else if (/صفر عشرين/.test(s)) out.grade = '0W-20';

  const w = s.match(/(\d+|one|two|three|a)\s*-?\s*years?\s*(?:of\s*)?warranty/) || s.match(/warranty\s*(?:of|for)?\s*(\d+|one|two|three)\s*years?/);
  const wm = s.match(/(\d+)\s*months?\s*(?:of\s*)?warranty/);
  if (w) out.warrantyMonths = n(w[1]) * 12;
  else if (wm) out.warrantyMonths = Number(wm[1]);
  else if (/ضمان\s*سنتين/.test(s)) out.warrantyMonths = 24;
  else if (/ضمان\s*(?:سنة|سنه)/.test(s)) out.warrantyMonths = 12;
  else {
    const wa = s.match(/ضمان\s*(\d+)\s*(سنوات|سنين|شهر|شهور)/);
    if (wa) out.warrantyMonths = Number(wa[1]) * (/شهر/.test(wa[2]) ? 1 : 12);
  }

  const nx = s.match(/(?:الجاي|القادم|الجايه|الجاية)\s*بعد\s*(\d+|عشره?|خمسه?|سبعه?)\s*(?:الاف|الف)/)
    || s.match(/next (?:change|service|one)?\s*(?:is\s*)?(?:in|after|at)\s*(\d[\d,]*|ten|five|seven)\s*(thousand|k\b|km)?/);
  if (nx) { let v = n(nx[1]); if (v < 1000) v *= 1000; out.nextIntervalKm = v; }

  const veh = s.match(/raptor|رابتر|f-?150|land ?cruiser|لاندكروزر|لاند|camry|كامري|patrol|باترول|tahoe|تاهو|accent|اكسنت|hilux|هايلكس/);
  if (veh) out.vehicleHint = veh[0];

  const ws = raw.match(/(?:at|from|in)\s+([A-Z][\w&' -]{2,40}?)(?:[,.]|$| for | and )/) || raw.match(/(?:عند|في|من)\s+(ورشة|مركز)\s+([^\s،,.]+(?:\s[^\s،,.]+)?)/);
  if (ws) out.workshopName = ws.length > 2 && ws[2] ? `${ws[1]} ${ws[2]}` : ws[1].trim();

  if (/^\s*(when|what|how much|show|find|did i)|last time|متى|كم دفعت|وش اخر|اخر مره|اخر مرة|وريني/.test(s)) out.intent = 'find';
  else if (/noise|rattl|sound|vibrat|leak|smell|warning light|knock|صوت|طقطق|تقطيع|رجفه|رجفة|تسريب|ريحه|ريحة|لمبه|لمبة/.test(s)) out.intent = 'problem';
  else if (out.category) out.intent = 'record';

  if (out.odometerKm == null && currentKm != null && out.intent === 'record') out.odometerKm = undefined;
  return out;
}

/** Fields the confirm screen must ask for before saving. */
export function missingFields(e: Extraction): ('category' | 'odometerKm' | 'costSar')[] {
  const m: ('category' | 'odometerKm' | 'costSar')[] = [];
  if (!e.category) m.push('category');
  if (e.odometerKm == null) m.push('odometerKm');
  if (e.costSar == null) m.push('costSar');
  return m;
}
