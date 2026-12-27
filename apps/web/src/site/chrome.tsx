import type { ReactNode } from 'react';
import { APP_URL, COPY, path, type Lang } from './copy';

const fonts = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap';
const mic = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--bg)" strokeWidth="1.9" strokeLinecap="round"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z M5 11a7 7 0 0 0 14 0 M12 18v3" /></svg>;

/** Root <html> for one language. Each language is its own root layout so lang/dir are right in the static HTML. */
export function Html({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href={fonts} />
        <link rel="icon" href="/favicon.svg" />
      </head>
      <body>{children}</body>
    </html>
  );
}

/** Header + footer for public pages. `here` is the page path without the language prefix, for the language switch. */
export function Site({ lang, here, children }: { lang: Lang; here: string; children: ReactNode }) {
  const t = COPY[lang];
  const other: Lang = lang === 'ar' ? 'en' : 'ar';
  return (
    <>
      <header className="top"><div className="wrap">
        <a className="logo" href={path(lang, '/')}><i>{mic}</i>{t.brand}</a>
        <nav className="nav">
          <a href={path(lang, '/how-it-works/')}>{t.nav.how}</a>
          <a href={path(lang, '/for-workshops/')}>{t.nav.workshops}</a>
          <a href={path(lang, '/faq/')}>{t.nav.faq}</a>
          <a className="lang" href={path(other, here)} hrefLang={other}>{t.nav.lang}</a>
          <a className="btn p" href={APP_URL}>{t.nav.open}</a>
        </nav>
      </div></header>
      <main>{children}</main>
      <footer><div className="wrap">
        <span>© 2027 {t.footer}</span>
        <span className="row"><a href={path(lang, '/about/')}>{t.nav.about}</a><a href={path(lang, '/privacy/')}>{t.privacy}</a><a href={path(lang, '/terms/')}>{t.terms}</a></span>
      </div></footer>
    </>
  );
}

export const meta = (lang: Lang, title: string, description: string, p: string) => ({
  title: title === COPY[lang].brand ? title : `${title} · ${COPY[lang].brand}`,
  description,
  alternates: { canonical: path(lang, p), languages: { en: p, ar: `/ar${p}` } },
});
