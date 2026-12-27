'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { P, type PLang } from './i18n';

const LANG_KEY = 'autolog.portal.lang';

/** localStorage-backed state, so sample-mode actions survive a reload. Reads after mount to keep the static HTML stable. */
export function useStored<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void, boolean] {
  const [v, setV] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(key); if (raw) setV(JSON.parse(raw)); } catch { /* ignore bad data */ }
    setReady(true);
  }, [key]);
  const set = (x: T | ((p: T) => T)) => setV((p) => {
    const n = typeof x === 'function' ? (x as (p: T) => T)(p) : x;
    try { localStorage.setItem(key, JSON.stringify(n)); } catch { /* storage full or blocked */ }
    return n;
  });
  return [v, set, ready];
}

export function usePortalLang(): [PLang, () => void] {
  const [lang, setLang] = useStored<PLang>(LANG_KEY, 'en');
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; }, [lang]);
  return [lang, () => setLang(lang === 'ar' ? 'en' : 'ar')];
}

/** Current tab from the URL hash, so each section can be linked and survives reload. */
export function useTab<K extends string>(keys: readonly K[]): [K, (k: K) => void] {
  const [tab, setTab] = useState<K>(keys[0]);
  useEffect(() => {
    const read = () => { const h = location.hash.slice(1) as K; setTab(keys.includes(h) ? h : keys[0]); };
    read(); window.addEventListener('hashchange', read); return () => window.removeEventListener('hashchange', read);
  }, [keys]);
  return [tab, (k) => { history.replaceState(null, '', `#${k}`); setTab(k); window.scrollTo(0, 0); }];
}

export function Shell<K extends string>({ title, lang, toggleLang, tabs, tab, setTab, badges, sub, onReset, children }: {
  title: string; lang: PLang; toggleLang: () => void; tabs: Record<K, string>; tab: K; setTab: (k: K) => void;
  badges?: Partial<Record<K, number>>; sub?: ReactNode; onReset: () => void; children: ReactNode;
}) {
  const t = P[lang];
  return (
    <div className="pt">
      <aside className="side">
        <a className="logo" href={lang === 'ar' ? '/ar/' : '/'}><i>A</i>{title}</a>
        {sub}
        <nav>{(Object.keys(tabs) as K[]).map((k) => (
          <button key={k} className={k === tab ? 'on' : ''} onClick={() => setTab(k)} aria-current={k === tab ? 'page' : undefined}>
            <span>{tabs[k]}</span>{badges?.[k] ? <b>{badges[k]}</b> : null}
          </button>))}
        </nav>
        <div className="sidefoot">
          <button className="btn s" onClick={toggleLang}>{t.lang}</button>
          <button className="btn g sm" onClick={onReset}>{t.reset}</button>
        </div>
      </aside>
      <main className="pmain">
        <p className="note" role="status">{t.sample}</p>
        <h1 className="ph">{tabs[tab]}</h1>
        {children}
      </main>
    </div>
  );
}

export const Stat = ({ label, value, tone }: { label: string; value: ReactNode; tone?: string }) => (
  <div className="card stat"><span className="mu sm">{label}</span><b className={tone}>{value}</b></div>
);
export const Stars = ({ n }: { n: number }) => <span className="stars" aria-label={`${n}/5`}>{'★★★★★'.slice(0, Math.round(n))}<i>{'★★★★★'.slice(Math.round(n))}</i></span>;
export const when = (iso: string, lang: PLang) => new Date(iso).toLocaleString(lang === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: iso.includes('T') ? '2-digit' : undefined, minute: iso.includes('T') ? '2-digit' : undefined });
