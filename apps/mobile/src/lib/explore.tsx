import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { toISO, type Problem, type RepairCase, type Review, type Workshop } from '@autolog/core';
import { SAMPLE_CASES, SAMPLE_PROBLEMS, SAMPLE_REVIEWS, SAMPLE_WORKSHOPS } from '@/data/sample-explore';

/**
 * Community + workshop directory. Today: bundled sample data plus the user's own actions
 * (saved items, reviews, published cases, booking requests) kept on this device.
 * Later: a Supabase-backed source implementing the same shape, with `sample` false.
 */
export interface BookingRequest { id: string; workshopId: string; vehicleId: string; service: string; date: string; slot: string; note: string; createdAt: string }
interface Mine { savedWs: string[]; savedCases: string[]; reviews: Review[]; published: RepairCase[]; bookings: BookingRequest[]; helpful: string[] }
const EMPTY: Mine = { savedWs: [], savedCases: [], reviews: [], published: [], bookings: [], helpful: [] };
const KEY = 'autolog.explore.v1';

interface Explore {
  sample: boolean;
  workshops: Workshop[];
  cases: RepairCase[];
  problems: Problem[];
  reviewsFor(workshopId: string): Review[];
  mine: Mine;
  toggleSaveWs(id: string): void;
  toggleSaveCase(id: string): void;
  toggleHelpful(caseId: string): void;
  addReview(r: Omit<Review, 'id' | 'date' | 'author' | 'verified'> & { verified?: boolean }): void;
  publishCase(c: Omit<RepairCase, 'id' | 'date' | 'author' | 'helpful'>): RepairCase;
  requestBooking(b: Omit<BookingRequest, 'id' | 'createdAt'>): void;
}
const Ctx = createContext<Explore | null>(null);
const uid = () => Math.random().toString(36).slice(2, 10);

export function ExploreProvider({ children }: { children: ReactNode }) {
  const [mine, setMine] = useState<Mine>(EMPTY);
  useEffect(() => { AsyncStorage.getItem(KEY).then((raw) => raw && setMine({ ...EMPTY, ...JSON.parse(raw) })); }, []);
  const update = (fn: (m: Mine) => Mine) => setMine((cur) => { const next = fn(cur); AsyncStorage.setItem(KEY, JSON.stringify(next)); return next; });
  const flip = (xs: string[], id: string) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]);

  const value = useMemo<Explore>(() => ({
    sample: true,
    workshops: SAMPLE_WORKSHOPS,
    cases: [...mine.published, ...SAMPLE_CASES].map((c) => (mine.helpful.includes(c.id) ? { ...c, helpful: c.helpful + 1 } : c)),
    problems: SAMPLE_PROBLEMS,
    reviewsFor: (wid) => [...mine.reviews, ...SAMPLE_REVIEWS].filter((r) => r.workshopId === wid).sort((a, b) => (a.date < b.date ? 1 : -1)),
    mine,
    toggleSaveWs: (id) => update((m) => ({ ...m, savedWs: flip(m.savedWs, id) })),
    toggleSaveCase: (id) => update((m) => ({ ...m, savedCases: flip(m.savedCases, id) })),
    toggleHelpful: (id) => update((m) => ({ ...m, helpful: flip(m.helpful, id) })),
    addReview: (r) => update((m) => ({ ...m, reviews: [{ ...r, id: 'my-' + uid(), date: toISO(new Date()), author: 'you', verified: !!r.verified }, ...m.reviews] })),
    publishCase: (c) => { const x: RepairCase = { ...c, id: 'my-' + uid(), date: toISO(new Date()), author: 'you', helpful: 0 }; update((m) => ({ ...m, published: [x, ...m.published] })); return x; },
    requestBooking: (b) => update((m) => ({ ...m, bookings: [{ ...b, id: uid(), createdAt: new Date().toISOString() }, ...m.bookings] })),
  }), [mine]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useExplore() { const x = useContext(Ctx); if (!x) throw new Error('ExploreProvider missing'); return x; }
