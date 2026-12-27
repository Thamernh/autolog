import { Platform } from 'react-native';

/**
 * Browser speech-to-text (Web Speech API: Chrome, Edge, Safari). Lets voice logging
 * work on the website without an account or our server. The browser's own speech
 * service does the transcription (Chrome sends audio to Google; Safari to Apple).
 */
type Rec = { lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number; start(): void; stop(): void; abort(): void;
  onresult: ((e: any) => void) | null; onerror: ((e: any) => void) | null; onend: (() => void) | null };

const Ctor = (): (new () => Rec) | null => {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const w = window as any;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};
export const browserSpeechAvailable = () => !!Ctor();

export interface Listening { stop(): void; cancel(): void }
/**
 * Starts listening. `onText` gets the running transcript (interim + final); `onDone` the final
 * text when the user stops or goes quiet; `onError` a reason ('denied' | 'no-speech' | 'other').
 */
export function listen(lang: 'ar' | 'en', h: { onText(t: string): void; onDone(t: string): void; onError(r: 'denied' | 'no-speech' | 'other'): void }): Listening | null {
  const C = Ctor();
  if (!C) return null;
  const r = new C();
  r.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
  r.interimResults = true;
  r.continuous = true;
  r.maxAlternatives = 1;
  let finalText = '';
  let latest = '';
  let failed = false;
  let cancelled = false;
  r.onresult = (e: any) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const piece = e.results[i][0].transcript;
      if (e.results[i].isFinal) finalText += piece + ' '; else interim += piece;
    }
    latest = (finalText + interim).trim();
    h.onText(latest);
  };
  r.onerror = (e: any) => {
    failed = true;
    const code = e?.error;
    h.onError(code === 'not-allowed' || code === 'service-not-allowed' ? 'denied' : code === 'no-speech' ? 'no-speech' : 'other');
  };
  r.onend = () => { if (!failed && !cancelled) { const t = (finalText.trim() || latest).trim(); if (t) h.onDone(t); else h.onError('no-speech'); } };
  r.start();
  return { stop: () => r.stop(), cancel: () => { cancelled = true; r.abort(); } };
}
