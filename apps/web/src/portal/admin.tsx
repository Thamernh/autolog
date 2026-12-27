'use client';
import { useState } from 'react';
import { fmt, SAMPLE_WORKSHOPS } from '@autolog/core';
import { P } from './i18n';
import { SAMPLE_AI_DAYS, SAMPLE_APPLICATIONS, SAMPLE_FLAGS, SAMPLE_USERS, type Application, type Flag, type User } from './sample';
import { Shell, Stat, useStored, usePortalLang, useTab } from './shell';

const TABS = ['overview', 'users', 'workshops', 'moderation', 'ai'] as const;
type Tab = (typeof TABS)[number];
const K = 'autolog.portal.admin.';

export function AdminPortal() {
  const [lang, toggleLang] = usePortalLang();
  const t = P[lang];
  const [tab, setTab] = useTab<Tab>(TABS);
  const [users, setUsers] = useStored<User[]>(K + 'users', SAMPLE_USERS);
  const [apps, setApps] = useStored<Application[]>(K + 'apps', SAMPLE_APPLICATIONS);
  const [flags, setFlags] = useStored<Flag[]>(K + 'flags', SAMPLE_FLAGS);
  const [q, setQ] = useState('');
  const pending = apps.filter((a) => a.status === 'pending');
  const open = flags.filter((f) => f.status === 'open');
  const today = SAMPLE_AI_DAYS[SAMPLE_AI_DAYS.length - 1];
  const total = SAMPLE_AI_DAYS.reduce((a, d) => a + d.calls, 0);
  const failed = SAMPLE_AI_DAYS.reduce((a, d) => a + d.failed, 0);
  const max = Math.max(...SAMPLE_AI_DAYS.map((d) => d.calls));
  const reset = () => { [K + 'users', K + 'apps', K + 'flags'].forEach((k) => localStorage.removeItem(k)); location.reload(); };
  const shownUsers = users.filter((u) => !q || `${u.name} ${u.city}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <Shell title={t.adm} lang={lang} toggleLang={toggleLang} tabs={t.admTabs} tab={tab} setTab={setTab} onReset={reset}
      badges={{ workshops: pending.length, moderation: open.length }}>
      {tab === 'overview' && <>
        <div className="stats">
          <Stat label={t.users} value={users.length} />
          <Stat label={t.activeUsers} value={users.filter((u) => u.status === 'active').length} />
          <Stat label={t.pending} value={pending.length} tone={pending.length ? 'acc' : ''} />
          <Stat label={t.flags} value={open.length} tone={open.length ? 'acc' : ''} />
          <Stat label={t.aiToday} value={today.calls} />
        </div>
        <div className="grid2">
          <div className="card"><h3 style={{ marginBottom: 8 }}>{t.admTabs.workshops}</h3>{pending.length ? pending.map((a) => <p key={a.id} className="sm" style={{ margin: '6px 0' }}>{a.name[lang]} · {a.city}</p>) : <p className="mu">{t.none}</p>}<button className="btn g sm" onClick={() => setTab('workshops')}>→</button></div>
          <div className="card"><h3 style={{ marginBottom: 8 }}>{t.admTabs.moderation}</h3>{open.length ? open.map((f) => <p key={f.id} className="sm" style={{ margin: '6px 0' }}>{t.kind[f.kind]}: {f.reason[lang]}</p>) : <p className="mu">{t.none}</p>}<button className="btn g sm" onClick={() => setTab('moderation')}>→</button></div>
        </div>
      </>}
      {tab === 'users' && <>
        <input placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 320, marginBottom: 12 }} aria-label={t.search} />
        <div className="card tw"><table><thead><tr><th>{t.users}</th><th>{t.city}</th><th>{t.joined}</th><th>{t.cars}</th><th>{t.records}</th><th>{t.cases}</th><th /></tr></thead><tbody>
          {shownUsers.map((u) => <tr key={u.id}><td><b>{u.name}</b><br /><span className={`pill ${u.status === 'active' ? 't-ok' : 't-ba'}`}>{u.status === 'active' ? t.active : t.suspended}</span></td><td>{u.city}</td><td>{fmt.date(u.joined, lang)}</td><td>{u.cars}</td><td>{u.records}</td><td>{u.cases}</td>
            <td><button className={`btn sm ${u.status === 'active' ? 'd' : 's'}`} onClick={() => setUsers((p) => p.map((x) => (x.id === u.id ? { ...x, status: x.status === 'active' ? 'suspended' : 'active' } : x)))}>{u.status === 'active' ? t.suspend : t.restore}</button></td></tr>)}
        </tbody></table></div>
      </>}
      {tab === 'workshops' && <>
        <p className="mu sm">{t.checkCr}</p>
        <div className="list">{apps.map((a) => <div key={a.id} className="card lr" data-app={a.id}>
          <span><h3 style={{ fontSize: 17 }}>{a.name[lang]}</h3><span className="sm mu">{a.city} · {t.cr} <span dir="ltr">{a.cr}</span> · {t.submitted} {fmt.date(a.submitted, lang)}</span><br /><span className="row" style={{ marginTop: 6, gap: 6 }}>{a.docs.map((d) => <span key={d} className="pill">{d}</span>)}</span></span>
          {a.status === 'pending' ? <span className="row"><button className="btn ok sm" onClick={() => setApps((p) => p.map((x) => (x.id === a.id ? { ...x, status: 'approved' } : x)))}>{t.approve}</button><button className="btn d sm" onClick={() => setApps((p) => p.map((x) => (x.id === a.id ? { ...x, status: 'rejected' } : x)))}>{t.reject}</button></span>
            : <span className={`pill ${a.status === 'approved' ? 't-ok' : 't-ba'}`}>{a.status === 'approved' ? t.approved : t.rejected}</span>}
        </div>)}
        {SAMPLE_WORKSHOPS.map((w) => <div key={w.id} className="card lr"><span><b>{w.name[lang]}</b><br /><span className="sm mu">{w.area[lang]}</span></span><span className={`pill ${w.verified ? 't-ok' : ''}`}>{w.verified ? t.approved : t.pending}</span></div>)}
        </div>
      </>}
      {tab === 'moderation' && <div className="list">{flags.map((f) => <div key={f.id} className="card" data-flag={f.id}>
        <div className="lr"><span><span className="pill t-wa">{t.kind[f.kind]}</span> <b>{f.target}</b></span><span className="sm mu">{t.reportedBy} {f.reporter} · {fmt.date(f.date, lang)}</span></div>
        <p style={{ margin: '8px 0 4px' }} dir="auto">“{f.text}”</p><p className="sm mu" style={{ margin: 0 }}>{f.reason[lang]}</p>
        {f.status === 'open' ? <div className="row" style={{ marginTop: 10 }}><button className="btn s sm" onClick={() => setFlags((p) => p.map((x) => (x.id === f.id ? { ...x, status: 'kept' } : x)))}>{t.keep}</button><button className="btn d sm" onClick={() => setFlags((p) => p.map((x) => (x.id === f.id ? { ...x, status: 'removed' } : x)))}>{t.removeIt}</button></div>
          : <span className={`pill ${f.status === 'kept' ? '' : 't-ba'}`} style={{ marginTop: 10 }}>{f.status === 'kept' ? t.kept : t.removed}</span>}
      </div>)}</div>}
      {tab === 'ai' && <>
        <div className="stats">
          <Stat label={t.calls} value={fmt.num(total)} />
          <Stat label={t.failRate} value={`${((100 * failed) / total).toFixed(1)}%`} />
          <Stat label={t.avg} value={`${(SAMPLE_AI_DAYS.reduce((a, d) => a + d.sec, 0) / SAMPLE_AI_DAYS.length).toFixed(1)} s`} />
        </div>
        <div className="card"><h3>{t.perDay}</h3>
          <div className="bars" role="img" aria-label={t.perDay}>{SAMPLE_AI_DAYS.map((d) => <div key={d.d} style={{ height: `${(100 * d.calls) / max}%` }} title={`${d.d}: ${d.calls}`}><span>{+d.d.slice(8)}</span></div>)}</div>
          <div className="tw" style={{ marginTop: 34 }}><table><thead><tr><th>{t.aiH}</th><th>{t.calls}</th><th>{t.failed}</th><th>{t.avg}</th></tr></thead><tbody>
            {[...SAMPLE_AI_DAYS].reverse().map((d) => <tr key={d.d}><td>{fmt.date(d.d, lang)}</td><td>{d.calls}</td><td>{d.failed}</td><td>{d.sec.toFixed(1)} s</td></tr>)}
          </tbody></table></div>
          <p className="sm mu">{t.aiNote}</p></div>
      </>}
    </Shell>
  );
}
