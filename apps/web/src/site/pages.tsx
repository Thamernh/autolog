import { fmt, SAMPLE_CASES, SAMPLE_WORKSHOPS } from '@autolog/core';
import { APP_URL, COPY, path, type Lang } from './copy';
import { Site } from './chrome';

export function HomePage({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const cases = SAMPLE_CASES.filter((c) => c.outcome === 'ok').slice(0, 3);
  const tag = (o: string) => (o === 'ok' ? ['t-ok', t.resolved] : o === 'partial' ? ['t-wa', t.partly] : ['t-ba', t.notResolved]);
  return (
    <Site lang={lang} here="/">
      <div className="wrap hero">
        <div>
          <h1>{t.heroH}</h1>
          <p>{t.heroP}</p>
          <div className="row" style={{ marginTop: 22 }}>
            <a className="btn p" href={APP_URL}>{t.heroCta}</a>
            <a className="btn s" href={path(lang, '/how-it-works/')}>{t.heroAlt}</a>
          </div>
          <p className="sm mu" style={{ marginTop: 14 }}>{t.heroNote}</p>
        </div>
        <div className="card">
          <span className="pill t-ac">{t.sayLabel}</span>
          <div className="say" style={{ marginTop: 10 }} dir="rtl">{t.sayText}</div>
          <div className="kv">{t.gets.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
          <p className="sm mu" style={{ marginBottom: 0 }}>✓ {t.getsNext}</p>
        </div>
      </div>
      <section><div className="wrap">
        <h2>{t.howH}</h2>
        <div className="grid3">{t.steps.map(([h, p], i) => <div key={h} className="card step"><b>0{i + 1}</b><h3>{h}</h3><p>{p}</p></div>)}</div>
      </div></section>
      <section><div className="wrap">
        <h2>{t.featH}</h2>
        <div className="grid3">{t.feats.map(([h, p]) => <div key={h} className="card feat"><h3>{h}</h3><p>{p}</p></div>)}</div>
      </div></section>
      <section><div className="wrap">
        <h2>{t.sampleH}</h2>
        <p className="note">{t.sampleNote}</p>
        <div className="grid3" style={{ marginTop: 16 }}>
          {cases.map((c) => { const w = SAMPLE_WORKSHOPS.find((x) => x.id === c.workshopId); const [cls, lbl] = tag(c.outcome); return (
            <div key={c.id} className="card case">
              <div className="row"><span className={`pill ${cls}`}>{lbl}</span><span className="pill">{t.sampleTag}</span></div>
              <h3>{c.title[lang]}</h3>
              <div className="sm mu">{c.car} · {fmt.km(c.km, lang)}{w ? ` · ${w.name[lang]}` : ''}</div>
              <div className="row" style={{ justifyContent: 'space-between', marginTop: 10 }}><span className="cost">{fmt.sar(c.costSar, lang)}</span><span className="sm mu">{c.recurrence[lang]}</span></div>
            </div>); })}
        </div>
      </div></section>
      <section><div className="wrap grid2" style={{ alignItems: 'center' }}>
        <div><h2>{t.wsH}</h2><p className="mu">{t.wsP}</p><a className="btn s" href={path(lang, '/for-workshops/')}>{t.wsCta}</a></div>
        <div className="card"><div className="grid2">{t.wsBenefits.map(([h]) => <div key={h}><b>✓</b> {h}</div>)}</div></div>
      </div></section>
      <section><div className="wrap"><div className="band"><div><h2 style={{ margin: 0 }}>{t.ctaH}</h2><p>{t.ctaP}</p></div><a className="btn p" href={APP_URL}>{t.heroCta}</a></div></div></section>
    </Site>
  );
}

export function HowPage({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  return (
    <Site lang={lang} here="/how-it-works/">
      <div className="wrap prose">
        <h1>{t.howH}</h1><p>{t.howIntro}</p>
        {t.howDetail.map(([h, p], i) => <div key={h}><h2>{i + 1}. {h}</h2><p>{p}</p></div>)}
        <p style={{ marginTop: 28 }}><a className="btn p" href={APP_URL}>{t.heroCta}</a></p>
      </div>
    </Site>
  );
}

export function WorkshopsPage({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  return (
    <Site lang={lang} here="/for-workshops/">
      <div className="wrap">
        <div className="prose"><h1>{t.wsPageH}</h1><p>{t.wsPageP}</p></div>
        <div className="grid2" style={{ marginTop: 20 }}>{t.wsBenefits.map(([h, p]) => <div key={h} className="card feat"><h3>{h}</h3><p>{p}</p></div>)}</div>
        <p className="mu" style={{ marginTop: 20 }}>{t.wsFree}</p>
        <a className="btn p" href="/workshop/">{t.wsCta}</a>
      </div>
    </Site>
  );
}

export function FaqPage({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  return (
    <Site lang={lang} here="/faq/">
      <div className="wrap prose"><h1>{t.faqH}</h1>{t.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
    </Site>
  );
}

export function AboutPage({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  return (
    <Site lang={lang} here="/about/">
      <div className="wrap prose">
        <h1>{t.aboutH}</h1><p>{t.aboutP}</p>
        <h2>{t.mission}</h2><p>{t.missionP}</p>
        <h2>{t.values}</h2><ul>{t.valuesList.map((v) => <li key={v}>{v}</li>)}</ul>
      </div>
    </Site>
  );
}

export function LegalPage({ lang, kind }: { lang: Lang; kind: 'privacy' | 'terms' }) {
  const t = COPY[lang];
  const body = kind === 'privacy' ? t.privacyBody : t.termsBody;
  return (
    <Site lang={lang} here={`/${kind}/`}>
      <div className="wrap prose">
        <h1>{kind === 'privacy' ? t.privacyH : t.termsH}</h1>
        <p className="note">{t.legalNote}</p>
        {body.map(([h, p]) => <div key={h}><h2>{h}</h2><p>{p}</p></div>)}
      </div>
    </Site>
  );
}
