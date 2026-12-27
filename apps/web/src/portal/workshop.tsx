'use client';
import { useState } from 'react';
import { caseStats, fmt, SAMPLE_CASES, SAMPLE_REVIEWS, SAMPLE_WORKSHOPS, type Review } from '@autolog/core';
import { P } from './i18n';
import { DEFAULT_PRICES, MORE_REVIEWS, SAMPLE_BOOKINGS, type Booking, type BookingStatus } from './sample';
import { Shell, Stars, Stat, useStored, usePortalLang, useTab, when } from './shell';

const TABS = ['overview', 'bookings', 'reviews', 'cases', 'profile'] as const;
type Tab = (typeof TABS)[number];
const ME = SAMPLE_WORKSHOPS[0];
const K = 'autolog.portal.ws.';
const tone: Record<BookingStatus, string> = { new: 't-ac', accepted: 't-ok', proposed: 't-wa', declined: 't-ba', done: '' };

export function WorkshopPortal() {
  const [lang, toggleLang] = usePortalLang();
  const t = P[lang];
  const [tab, setTab] = useTab<Tab>(TABS);
  const [bookings, setBookings] = useStored<Booking[]>(K + 'bookings', SAMPLE_BOOKINGS);
  const [replies, setReplies] = useStored<Record<string, string>>(K + 'replies', {});
  const [profile, setProfile] = useStored(K + 'profile', { name: ME.name.en, phone: ME.phone, hours: ME.hours.en, makes: ME.makes.join(', '), specs: ME.specs.join(', '), prices: DEFAULT_PRICES.map((p) => ({ job: p.job.en, jobAr: p.job.ar, min: p.min, max: p.max })) });
  const reviews: Review[] = [...SAMPLE_REVIEWS.filter((r) => r.workshopId === ME.id), ...MORE_REVIEWS].sort((a, b) => b.date.localeCompare(a.date));
  const cases = SAMPLE_CASES.filter((c) => c.workshopId === ME.id);
  const stats = caseStats(cases);
  const pendingReplies = reviews.filter((r) => !replies[r.id]);
  const newCount = bookings.filter((b) => b.status === 'new').length;
  const upcoming = bookings.filter((b) => b.status === 'accepted' || b.status === 'proposed');
  const reset = () => { [K + 'bookings', K + 'replies', K + 'profile'].forEach((k) => localStorage.removeItem(k)); location.reload(); };

  return (
    <Shell title={t.ws} lang={lang} toggleLang={toggleLang} tabs={t.wsTabs} tab={tab} setTab={setTab} onReset={reset}
      badges={{ bookings: newCount, reviews: pendingReplies.length }}
      sub={<div className="who"><span className="mu">{t.viewingAs}</span><b>{ME.name[lang]}</b>{ME.area[lang]}</div>}>
      {tab === 'overview' && <>
        <div className="stats">
          <Stat label={t.newReq} value={newCount} tone={newCount ? 'acc' : ''} />
          <Stat label={t.upcoming} value={upcoming.length} />
          <Stat label={t.rating} value={<>{ME.rating.toFixed(1)} <Stars n={ME.rating} /></>} />
          <Stat label={t.cases} value={cases.length} />
          <Stat label={t.resolvedRate} value={`${stats.resolvedPct}%`} />
        </div>
        <div className="grid2">
          <div className="card"><h3 style={{ marginBottom: 10 }}>{t.nextUp}</h3>
            {upcoming.length ? upcoming.map((b) => <div key={b.id} className="lr" style={{ padding: '8px 0' }}><span><b>{b.service[lang]}</b><br /><span className="sm mu">{b.car}</span></span><span className="sm">{when(b.proposed ?? b.preferred, lang)}</span></div>) : <p className="mu">{t.none}</p>}
            <button className="btn g sm" onClick={() => setTab('bookings')}>{t.wsTabs.bookings} →</button></div>
          <div className="card"><h3 style={{ marginBottom: 10 }}>{t.needsReply}</h3>
            {pendingReplies.length ? pendingReplies.slice(0, 3).map((r) => <div key={r.id} style={{ padding: '8px 0' }}><Stars n={r.stars} /> <span className="sm">{r.text}</span></div>) : <p className="mu">{t.none}</p>}
            <button className="btn g sm" onClick={() => setTab('reviews')}>{t.wsTabs.reviews} →</button></div>
        </div>
      </>}
      {tab === 'bookings' && <Bookings lang={lang} bookings={bookings} setBookings={setBookings} />}
      {tab === 'reviews' && <div className="list">{reviews.map((r) => <ReviewCard key={r.id} lang={lang} r={r} reply={replies[r.id]} onReply={(text) => setReplies((p) => ({ ...p, [r.id]: text }))} />)}</div>}
      {tab === 'cases' && <>
        <p className="mu">{t.casesP}</p>
        <div className="list">{cases.map((c) => <div key={c.id} className="card lr">
          <span><span className={`pill ${c.outcome === 'ok' ? 't-ok' : c.outcome === 'partial' ? 't-wa' : 't-ba'}`}>{t.outcome[c.outcome]}</span><h3 style={{ fontSize: 16, margin: '8px 0 2px' }}>{c.title[lang]}</h3><span className="sm mu">{c.car} · {fmt.km(c.km, lang)} · {fmt.date(c.date, lang)}</span></span>
          <b>{fmt.sar(c.costSar, lang)}</b></div>)}</div>
      </>}
      {tab === 'profile' && <Profile lang={lang} profile={profile} setProfile={setProfile} />}
    </Shell>
  );
}

function Bookings({ lang, bookings, setBookings }: { lang: 'en' | 'ar'; bookings: Booking[]; setBookings: (f: (p: Booking[]) => Booking[]) => void }) {
  const t = P[lang];
  const [filter, setFilter] = useState<'all' | BookingStatus>('all');
  const [proposing, setProposing] = useState<string | null>(null);
  const [time, setTime] = useState('');
  const set = (id: string, status: BookingStatus, proposed?: string) => setBookings((p) => p.map((b) => (b.id === id ? { ...b, status, proposed } : b)));
  const shown = bookings.filter((b) => filter === 'all' || b.status === filter);
  return <>
    <div className="chips">{(['all', 'new', 'accepted', 'proposed', 'done', 'declined'] as const).map((f) => <button key={f} className={`chip ${filter === f ? 'on' : ''}`} onClick={() => setFilter(f)}>{f === 'all' ? t.all : t.status[f]} ({f === 'all' ? bookings.length : bookings.filter((b) => b.status === f).length})</button>)}</div>
    <div className="list">{shown.length ? shown.map((b) => <div key={b.id} className="card" data-booking={b.id}>
      <div className="lr"><span><span className={`pill ${tone[b.status]}`}>{t.status[b.status]}</span><h3 style={{ fontSize: 17, margin: '8px 0 2px' }}>{b.service[lang]}</h3><span className="sm mu">{b.car} · {fmt.km(b.km, lang)} · {t.customer} {b.customer}</span></span>
        <span className="sm" style={{ textAlign: 'end' }}><span className="mu">{t.preferred}</span><br /><b>{when(b.preferred, lang)}</b>{b.proposed && <><br /><span className="mu">→ {when(b.proposed, lang)}</span></>}</span></div>
      {b.notes && <p className="sm" style={{ margin: '10px 0 0' }}><span className="mu">{t.notes}: </span>{b.notes}</p>}
      {proposing === b.id ? <div className="row" style={{ marginTop: 12 }}>
        <input type="datetime-local" value={time} onChange={(e) => setTime(e.target.value)} style={{ maxWidth: 240 }} aria-label={t.propose} />
        <button className="btn p sm" disabled={!time} onClick={() => { set(b.id, 'proposed', time); setProposing(null); }}>{t.send}</button>
        <button className="btn g sm" onClick={() => setProposing(null)}>{t.cancel}</button></div>
      : (b.status === 'new' || b.status === 'proposed') ? <div className="row" style={{ marginTop: 12 }}>
        <button className="btn p sm" onClick={() => set(b.id, 'accepted')}>{t.accept}</button>
        <button className="btn s sm" onClick={() => { setProposing(b.id); setTime(b.preferred); }}>{t.propose}</button>
        <button className="btn d sm" onClick={() => set(b.id, 'declined')}>{t.decline}</button></div>
      : b.status === 'accepted' ? <div className="row" style={{ marginTop: 12 }}><button className="btn ok sm" onClick={() => set(b.id, 'done')}>{t.markDone}</button></div> : null}
    </div>) : <p className="mu">{t.none}</p>}</div>
  </>;
}

function ReviewCard({ lang, r, reply, onReply }: { lang: 'en' | 'ar'; r: Review; reply?: string; onReply: (s: string) => void }) {
  const t = P[lang];
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(reply ?? '');
  return <div className="card" data-review={r.id}>
    <div className="lr"><span><Stars n={r.stars} /> <b className="sm">{r.author}</b> <span className="sm mu">· {fmt.date(r.date, lang)}</span></span><span className={`pill ${r.verified ? 't-ok' : ''}`}>{r.verified ? t.verified : t.unverified}</span></div>
    <p style={{ margin: '8px 0 0' }} dir="auto">{r.text}</p>
    {open ? <div style={{ marginTop: 10 }}><label className="f">{t.yourReply}<textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={t.replyPh} /></label>
      <div className="row" style={{ marginTop: 8 }}><button className="btn p sm" disabled={!text.trim()} onClick={() => { onReply(text.trim()); setOpen(false); }}>{t.send}</button><button className="btn g sm" onClick={() => setOpen(false)}>{t.cancel}</button></div></div>
    : reply ? <div className="replyb"><b className="sm">{t.yourReply}</b><p style={{ margin: '4px 0 0' }} dir="auto">{reply}</p><button className="btn g sm" onClick={() => setOpen(true)}>{t.edit}</button></div>
    : <button className="btn s sm" style={{ marginTop: 10 }} onClick={() => setOpen(true)}>{t.reply}</button>}
  </div>;
}

type Prof = { name: string; phone: string; hours: string; makes: string; specs: string; prices: { job: string; jobAr: string; min: number; max: number }[] };
function Profile({ lang, profile, setProfile }: { lang: 'en' | 'ar'; profile: Prof; setProfile: (p: Prof) => void }) {
  const t = P[lang];
  const [d, setD] = useState(profile);
  const [saved, setSaved] = useState(false);
  const up = (p: Partial<Prof>) => { setD({ ...d, ...p }); setSaved(false); };
  const bad = d.prices.some((p) => !p.job.trim() || p.min <= 0 || p.max < p.min);
  return <div className="list">
    <div className="card"><h3 style={{ marginBottom: 12 }}>{t.details}</h3><div className="fg">
      <label className="f">{t.name}<input value={d.name} onChange={(e) => up({ name: e.target.value })} /></label>
      <label className="f">{t.phone}<input value={d.phone} onChange={(e) => up({ phone: e.target.value })} dir="ltr" /></label>
      <label className="f">{t.hours}<input value={d.hours} onChange={(e) => up({ hours: e.target.value })} /></label>
      <label className="f">{t.makes}<input value={d.makes} onChange={(e) => up({ makes: e.target.value })} /></label>
      <label className="f">{t.specs}<input value={d.specs} onChange={(e) => up({ specs: e.target.value })} /></label>
    </div></div>
    <div className="card"><h3>{t.priceH}</h3><p className="mu sm">{t.priceP}</p>
      <div className="tw"><table><thead><tr><th>{t.job}</th><th>{t.from} (SAR)</th><th>{t.to} (SAR)</th><th /></tr></thead><tbody>
        {d.prices.map((p, i) => <tr key={i}>
          <td><input value={lang === 'ar' ? p.jobAr || p.job : p.job} onChange={(e) => up({ prices: d.prices.map((x, j) => (j === i ? (lang === 'ar' ? { ...x, jobAr: e.target.value } : { ...x, job: e.target.value, jobAr: x.jobAr }) : x)) })} /></td>
          <td><input type="number" min={0} value={p.min} onChange={(e) => up({ prices: d.prices.map((x, j) => (j === i ? { ...x, min: +e.target.value } : x)) })} style={{ maxWidth: 110 }} /></td>
          <td><input type="number" min={0} value={p.max} onChange={(e) => up({ prices: d.prices.map((x, j) => (j === i ? { ...x, max: +e.target.value } : x)) })} style={{ maxWidth: 110 }} /></td>
          <td><button className="btn g sm" onClick={() => up({ prices: d.prices.filter((_, j) => j !== i) })}>{t.remove}</button></td></tr>)}
      </tbody></table></div>
      <button className="btn s sm" style={{ marginTop: 10 }} onClick={() => up({ prices: [...d.prices, { job: '', jobAr: '', min: 0, max: 0 }] })}>+ {t.add}</button>
    </div>
    <div className="row"><button className="btn p" disabled={bad} onClick={() => { setProfile(d); setSaved(true); }}>{t.save}</button>{saved && <span className="pill t-ok">✓ {t.saved}</span>}</div>
  </div>;
}
