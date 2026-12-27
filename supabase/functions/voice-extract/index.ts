// Supabase Edge Function: audio or text -> transcript -> structured service record.
// Secrets (supabase secrets set ...): ANTHROPIC_API_KEY, STT_API_KEY, optional STT_MODEL.
import Anthropic from 'npm:@anthropic-ai/sdk';
import { z } from 'npm:zod@3';
import { createClient } from 'npm:@supabase/supabase-js@2';

const CATEGORIES = ['oil', 'battery', 'brakes', 'tyres', 'ac', 'engine', 'fluids', 'suspension', 'other'] as const;

const Extraction = z.object({
  intent: z.enum(['record', 'find', 'problem', 'unknown']),
  vehicleHint: z.string().nullable(),
  category: z.enum(CATEGORIES).nullable(),
  titleEn: z.string().nullable(),
  titleAr: z.string().nullable(),
  serviceDate: z.string().nullable(),
  odometerKm: z.number().int().nullable(),
  costSar: z.number().nullable(),
  brand: z.string().nullable(),
  grade: z.string().nullable(),
  warrantyMonths: z.number().int().nullable(),
  nextIntervalKm: z.number().int().nullable(),
  workshopName: z.string().nullable(),
});

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: Object.keys(Extraction.shape),
  properties: {
    intent: { type: 'string', enum: ['record', 'find', 'problem', 'unknown'] },
    vehicleHint: { type: ['string', 'null'], description: 'Model or nickname the speaker named, as written in the vehicle list if it matches' },
    category: { type: ['string', 'null'], enum: [...CATEGORIES, null] },
    titleEn: { type: ['string', 'null'] },
    titleAr: { type: ['string', 'null'] },
    serviceDate: { type: ['string', 'null'], description: 'YYYY-MM-DD' },
    odometerKm: { type: ['integer', 'null'] },
    costSar: { type: ['number', 'null'] },
    brand: { type: ['string', 'null'] },
    grade: { type: ['string', 'null'], description: 'Oil viscosity like 5W-30' },
    warrantyMonths: { type: ['integer', 'null'] },
    nextIntervalKm: { type: ['integer', 'null'], description: 'Distance until next service, not the absolute odometer' },
    workshopName: { type: ['string', 'null'] },
  },
};

const SYSTEM = `You turn a Saudi driver's spoken note about their car into one structured service record.
Notes are in English, Saudi Arabic dialect, or a mix. Dialect examples: "الموتر" = the car, "ماشي ١٤٠ ألف" = odometer 140,000 km, "كلفني" = it cost me, "التغيير الجاي بعد عشرة آلاف" = next change in 10,000 km, "خمسة ثلاثين" after an oil brand = 5W-30.
Rules:
- intent is "record" only when the driver says a service or repair was done. A question about past records is "find"; a description of a symptom is "problem".
- Resolve relative dates ("today", "اليوم", "yesterday", "أمس") against the provided today date.
- "140 ألف" or "140k" means 140000 km. Costs are Saudi riyals.
- Use null for anything not said. Never guess a value the driver did not state.
- titleEn / titleAr: short service title in each language, e.g. "Battery replacement" / "تغيير البطارية".
- Brand names keep their Latin spelling (Mobil 1, ACDelco).`;

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

async function transcribe(audio: File, lang: string): Promise<string> {
  // Speech-to-text provider. Default: OpenAI transcription endpoint (strong Gulf Arabic accuracy).
  // Swap this function to change provider; nothing else depends on it.
  const form = new FormData();
  form.append('file', audio);
  form.append('model', Deno.env.get('STT_MODEL') ?? 'gpt-4o-transcribe');
  if (lang === 'ar') form.append('language', 'ar');
  const res = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('STT_API_KEY')}` }, body: form });
  if (!res.ok) throw new Error(`stt ${res.status}`);
  return (await res.json()).text as string;
}

const anthropic = new Anthropic();

/** Server key: new-style secret key (SUPABASE_SECRET_KEYS JSON) with the legacy service_role key as fallback. */
function secretKey(): string {
  try { const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}'); if (keys.default) return keys.default; } catch { /* not set */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
}
const admin = createClient(Deno.env.get('SUPABASE_URL')!, secretKey(), { auth: { persistSession: false } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  // The caller must be a signed-in user: check their access token ourselves (verify_jwt is off, see config.toml).
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: { user } } = token ? await admin.auth.getUser(token) : { data: { user: null } };
  if (!user) return json({ error: 'unauthorized' }, 401);

  const form = await req.formData();
  const ctx = JSON.parse(String(form.get('context') ?? '{}')) as { lang?: string; today?: string; vehicles?: { id: string; label: string }[] };
  const audio = form.get('audio');
  let transcript = String(form.get('text') ?? '').trim();
  if (audio instanceof File && audio.size > 0) {
    if (audio.size > 10 * 1024 * 1024) return json({ error: 'audio too large' }, 413);
    transcript = await transcribe(audio, ctx.lang ?? 'ar');
  }
  if (!transcript) return json({ error: 'empty' }, 400);

  const msg = await anthropic.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 2000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    system: SYSTEM,
    messages: [{ role: 'user', content: `Today: ${ctx.today}\nDriver's vehicles: ${(ctx.vehicles ?? []).map((v) => v.label).join('; ') || 'none'}\n\nNote:\n${transcript}` }],
  } as any);

  await admin.from('ai_usage').insert({ user_id: user.id, feature: 'extract', input_units: msg.usage.input_tokens, output_units: msg.usage.output_tokens, model: msg.model });

  if (msg.stop_reason === 'refusal') return json({ transcript, extraction: { intent: 'unknown' } });
  const text = msg.content.filter((b: any) => b.type === 'text').map((b: any) => b.text).join('');
  const parsed = Extraction.safeParse(JSON.parse(text));
  if (!parsed.success) return json({ error: 'bad extraction' }, 502);
  const e = parsed.data;
  // Map to the app's Extraction shape (undefined instead of null; L10n title).
  const out: Record<string, unknown> = { intent: e.intent };
  for (const [k, v] of Object.entries(e)) if (v !== null && !['titleEn', 'titleAr', 'intent'].includes(k)) out[k] = v;
  if (e.titleEn || e.titleAr) out.title = { en: e.titleEn ?? e.titleAr, ar: e.titleAr ?? e.titleEn };
  return json({ transcript, extraction: out });
});
