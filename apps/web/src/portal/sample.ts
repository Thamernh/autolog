/**
 * Fictional data for the workshop and admin portals, shown until accounts and the Supabase
 * tables are live. Every screen that uses it shows the sample banner.
 */
export type BookingStatus = 'new' | 'accepted' | 'proposed' | 'declined' | 'done';
export interface Booking { id: string; customer: string; car: string; km: number; service: { en: string; ar: string }; notes: string; preferred: string; status: BookingStatus; proposed?: string }

export const SAMPLE_BOOKINGS: Booking[] = [
  { id: 'b1', customer: '#A7F2', car: '2018 F-150 Raptor 3.5L', km: 121400, service: { en: 'Cold-start rattle diagnosis', ar: 'تشخيص طقطقة التشغيل البارد' }, notes: 'Rattle 2–3 seconds on cold start, worse after the car sits overnight.', preferred: '2027-01-03T09:00', status: 'new' },
  { id: 'b2', customer: '#K19C', car: '2019 F-150 3.5L EcoBoost', km: 98200, service: { en: 'Oil service + inspection', ar: 'صيانة زيت + فحص' }, notes: 'Last oil change at 90,000 km.', preferred: '2027-01-02T17:30', status: 'new' },
  { id: 'b3', customer: '#M03D', car: '2020 Tahoe 5.3L', km: 76500, service: { en: 'Transmission fluid service', ar: 'تغيير زيت القير' }, notes: 'Slight shudder at 60–70 km/h.', preferred: '2027-01-04T10:00', status: 'new' },
  { id: 'b4', customer: '#T55A', car: '2017 RAM 1500 5.7L', km: 154000, service: { en: 'Spark plugs + coils', ar: 'بواجي + كويلات' }, notes: 'Misfire light came on once on the highway.', preferred: '2026-12-29T16:00', status: 'accepted' },
  { id: 'b5', customer: '#R88B', car: '2016 Sierra 6.2L', km: 188000, service: { en: 'Brake pads front', ar: 'فحمات أمامية' }, notes: '', preferred: '2026-12-21T11:00', status: 'done' },
];

export const MORE_REVIEWS = [
  { id: 'x1', workshopId: 'w1', author: '#Q41L', date: '2026-11-02', stars: 2, verified: true, text: 'Car was ready late and nobody called me. The repair itself held up.' },
  { id: 'x2', workshopId: 'w1', author: '#B07S', date: '2026-12-11', stars: 5, verified: false, text: 'Honest advice, told me the chain was fine and only the phasers needed work.' },
];

export const DEFAULT_PRICES = [
  { job: { en: 'Oil service (synthetic)', ar: 'تغيير زيت (صناعي)' }, min: 220, max: 380 },
  { job: { en: 'Cam phasers + timing chain kit', ar: 'كامات + طقم جنزير' }, min: 3900, max: 5200 },
  { job: { en: 'Transmission fluid service', ar: 'تغيير زيت القير' }, min: 450, max: 750 },
  { job: { en: 'Full diagnostic scan', ar: 'فحص كمبيوتر شامل' }, min: 150, max: 250 },
];

export interface User { id: string; name: string; city: string; joined: string; cars: number; records: number; cases: number; status: 'active' | 'suspended' }
export const SAMPLE_USERS: User[] = [
  { id: 'u1', name: 'Driver #A7F2', city: 'Riyadh', joined: '2026-12-02', cars: 2, records: 31, cases: 2, status: 'active' },
  { id: 'u2', name: 'Driver #K19C', city: 'Jeddah', joined: '2026-12-05', cars: 1, records: 12, cases: 1, status: 'active' },
  { id: 'u3', name: 'Driver #M03D', city: 'Riyadh', joined: '2026-12-09', cars: 3, records: 44, cases: 0, status: 'active' },
  { id: 'u4', name: 'Driver #T55A', city: 'Dammam', joined: '2026-12-14', cars: 1, records: 5, cases: 1, status: 'active' },
  { id: 'u5', name: 'Driver #Z90X', city: 'Riyadh', joined: '2026-12-20', cars: 1, records: 0, cases: 6, status: 'suspended' },
  { id: 'u6', name: 'Driver #H62E', city: 'Khobar', joined: '2026-12-22', cars: 2, records: 9, cases: 1, status: 'active' },
];

export interface Application { id: string; name: { en: string; ar: string }; city: string; cr: string; submitted: string; docs: string[]; status: 'pending' | 'approved' | 'rejected' }
export const SAMPLE_APPLICATIONS: Application[] = [
  { id: 'a1', name: { en: 'Al Rawabi Auto Electric', ar: 'الروابي لكهرباء السيارات' }, city: 'Riyadh', cr: '10100000001', submitted: '2026-12-23', docs: ['CR', 'Municipality licence', 'Photos'], status: 'pending' },
  { id: 'a2', name: { en: 'Corniche Tyre House', ar: 'بيت الكورنيش للإطارات' }, city: 'Jeddah', cr: '40300000002', submitted: '2026-12-25', docs: ['CR', 'Photos'], status: 'pending' },
  { id: 'a3', name: { en: 'Eastern Gear Specialists', ar: 'الشرقية لتخصص القير' }, city: 'Dammam', cr: '20500000003', submitted: '2026-12-26', docs: ['CR', 'Municipality licence'], status: 'pending' },
];

export interface Flag { id: string; kind: 'case' | 'review'; target: string; text: string; reason: { en: string; ar: string }; reporter: string; date: string; status: 'open' | 'kept' | 'removed' }
export const SAMPLE_FLAGS: Flag[] = [
  { id: 'f1', kind: 'review', target: 'Desert Torque Garage', text: 'Worst garage ever, call 05xxxxxxxx for a better one.', reason: { en: 'Contains contact details / spam', ar: 'فيه رقم تواصل / سبام' }, reporter: '#A7F2', date: '2026-12-24', status: 'open' },
  { id: 'f2', kind: 'case', target: 'Thicker oil + oil change only', text: 'Six identical cases posted within an hour by the same account.', reason: { en: 'Possible duplicate posting', ar: 'نشر مكرر محتمل' }, reporter: 'Auto-check', date: '2026-12-25', status: 'open' },
  { id: 'f3', kind: 'review', target: 'Wadi Tyres & Battery', text: 'Price was double what they quoted on the phone.', reason: { en: 'Workshop disputes the review', ar: 'الورشة تعترض على التقييم' }, reporter: 'Wadi Tyres & Battery', date: '2026-12-26', status: 'open' },
];

/** Voice extractions per day (last 14 days), sample. */
export const SAMPLE_AI_DAYS = [
  { d: '2026-12-14', calls: 42, failed: 2, sec: 1.9 }, { d: '2026-12-15', calls: 51, failed: 3, sec: 2.0 },
  { d: '2026-12-16', calls: 47, failed: 1, sec: 1.8 }, { d: '2026-12-17', calls: 63, failed: 4, sec: 2.1 },
  { d: '2026-12-18', calls: 58, failed: 2, sec: 1.9 }, { d: '2026-12-19', calls: 39, failed: 1, sec: 1.7 },
  { d: '2026-12-20', calls: 44, failed: 2, sec: 1.8 }, { d: '2026-12-21', calls: 71, failed: 5, sec: 2.3 },
  { d: '2026-12-22', calls: 77, failed: 3, sec: 2.0 }, { d: '2026-12-23', calls: 69, failed: 2, sec: 1.9 },
  { d: '2026-12-24', calls: 82, failed: 4, sec: 2.1 }, { d: '2026-12-25', calls: 90, failed: 3, sec: 2.0 },
  { d: '2026-12-26', calls: 86, failed: 2, sec: 1.9 }, { d: '2026-12-27', calls: 64, failed: 1, sec: 1.8 },
];
