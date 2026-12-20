import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { I18nManager, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import type { Locale } from '@autolog/core';

const en = {
  appName: 'AutoLog', tagline: 'Your car’s history, by voice.',
  home: 'Home', garage: 'Garage', voice: 'Voice', profile: 'Profile',
  hello: 'Welcome back', spentYear: 'Spent this year', overdue: 'Overdue', dueSoon: 'Due soon', upcoming: 'Upcoming',
  noVehicles: 'No vehicles yet', addVehicle: 'Add vehicle', addRecord: 'Add record', reminders: 'Reminders', warranties: 'Warranties', timeline: 'Timeline', recent: 'Recent records', noRecords: 'No records yet. Tap the mic and say what you did.',
  make: 'Make', model: 'Model', year: 'Year', nickname: 'Nickname (optional)', plate: 'Plate (optional)', odometer: 'Odometer (km)',
  save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', done: 'Done', markDone: 'Mark done', vehicle: 'Vehicle',
  category: 'Service', title: 'Title', date: 'Date (YYYY-MM-DD)', mileage: 'Mileage (km)', cost: 'Cost (SAR)', workshop: 'Workshop', parts: 'Parts / brand', notes: 'Notes', warrantyMonths: 'Warranty (months)', nextKm: 'Next service in (km)',
  voiceTitle: 'Tell AutoLog what you did', voiceHint: 'e.g. “Changed the oil today at 140,000 km, Mobil 1 5W-30, 280 riyals.”',
  tapToTalk: 'Tap to talk', listening: 'Listening… tap to stop', processing: 'Understanding…', orType: 'Or type it', extract: 'Continue',
  confirmTitle: 'Check before saving', savedOk: 'Saved. Reminders and warranty updated.',
  voiceOffline: 'Voice recording needs a signed-in account (it is processed on our server). You can type instead.',
  micDenied: 'Microphone permission is off. Enable it in Settings, or type instead.',
  notRecord: 'That sounds like a question or a problem. Logging services works today; search and community are coming next.',
  signIn: 'Sign in', email: 'Email', sendCode: 'Send code', code: '6-digit code', verify: 'Verify', useOffline: 'Continue without account', offlineNote: 'Without an account, data stays on this device only.',
  language: 'Language', signOut: 'Sign out', localMode: 'Local mode (not synced)', syncedAs: 'Synced as', codeSent: 'Code sent. Check your email.',
  odoLower: 'This is lower than the last reading. Check the number.', odoJump: 'That is a big jump from the last reading. Check the number.',
  required: 'Required', ends: 'Ends', active: 'Active', expiring: 'Ending soon', expired: 'Expired', kmLeft: 'km left', kmOver: 'km overdue', daysLeft: 'days left', daysOver: 'days overdue',
  welcomeTitle: 'Every service, every riyal, on record.', getStarted: 'Get started', chooseLang: 'Choose your language', deleteConfirm: 'Delete this record?',
  restartRtl: 'Restart the app to apply the layout direction.', source: 'Source', voiceSrc: 'Voice', manualSrc: 'Manual', scanSrc: 'Scan', expenses: 'Expenses', byCategory: 'By category', privacy: 'Privacy', exportData: 'Export my data',
};
export type Dict = typeof en;
const ar: Dict = {
  appName: 'أوتولوق', tagline: 'سجل سيارتك بصوتك.',
  home: 'الرئيسية', garage: 'الكراج', voice: 'المساعد', profile: 'حسابي',
  hello: 'هلا والله', spentYear: 'المصروف هالسنة', overdue: 'متأخرة', dueSoon: 'قريبة', upcoming: 'قادمة',
  noVehicles: 'ما فيه سيارات', addVehicle: 'أضف سيارة', addRecord: 'أضف سجل', reminders: 'التذكيرات', warranties: 'الضمانات', timeline: 'السجل', recent: 'آخر السجلات', noRecords: 'ما فيه سجلات. اضغط المايك وقل وش سويت.',
  make: 'الشركة', model: 'الموديل', year: 'السنة', nickname: 'اسم مختصر (اختياري)', plate: 'اللوحة (اختياري)', odometer: 'العداد (كم)',
  save: 'حفظ', cancel: 'إلغاء', delete: 'حذف', edit: 'تعديل', done: 'تم', markDone: 'تم الإنجاز', vehicle: 'السيارة',
  category: 'الخدمة', title: 'العنوان', date: 'التاريخ (YYYY-MM-DD)', mileage: 'الممشى (كم)', cost: 'التكلفة (ريال)', workshop: 'الورشة', parts: 'القطع / الماركة', notes: 'ملاحظات', warrantyMonths: 'الضمان (شهور)', nextKm: 'الصيانة الجاية بعد (كم)',
  voiceTitle: 'قل لأوتولوق وش سويت', voiceHint: 'مثال: «غيرت الزيت اليوم على ١٤٠ ألف، موبيل ون، بـ٢٨٠ ريال.»',
  tapToTalk: 'اضغط وتكلم', listening: 'أسمعك… اضغط للإيقاف', processing: 'جاري الفهم…', orType: 'أو اكتبها', extract: 'متابعة',
  confirmTitle: 'راجع قبل الحفظ', savedOk: 'انحفظ. تحدثت التذكيرات والضمان.',
  voiceOffline: 'تسجيل الصوت يحتاج حساب (يتعالج على السيرفر). تقدر تكتب بدلها.',
  micDenied: 'صلاحية المايك مقفلة. فعّلها من الإعدادات أو اكتب.',
  notRecord: 'هذا سؤال أو مشكلة. تسجيل الصيانة متاح الحين، والبحث والمجتمع قريب.',
  signIn: 'تسجيل الدخول', email: 'البريد', sendCode: 'أرسل الرمز', code: 'الرمز (٦ أرقام)', verify: 'تحقق', useOffline: 'كمّل بدون حساب', offlineNote: 'بدون حساب، البيانات تبقى على هذا الجهاز فقط.',
  language: 'اللغة', signOut: 'تسجيل الخروج', localMode: 'وضع محلي (بدون مزامنة)', syncedAs: 'متزامن باسم', codeSent: 'انرسل الرمز. شيّك بريدك.',
  odoLower: 'الرقم أقل من آخر قراءة. راجعه.', odoJump: 'فرق كبير عن آخر قراءة. راجع الرقم.',
  required: 'مطلوب', ends: 'ينتهي', active: 'ساري', expiring: 'ينتهي قريباً', expired: 'منتهي', kmLeft: 'كم متبقي', kmOver: 'كم متأخر', daysLeft: 'يوم متبقي', daysOver: 'يوم متأخر',
  welcomeTitle: 'كل صيانة، وكل ريال، موثّق.', getStarted: 'ابدأ', chooseLang: 'اختر لغتك', deleteConfirm: 'تحذف السجل؟',
  restartRtl: 'أعد تشغيل التطبيق لتطبيق اتجاه الواجهة.', source: 'المصدر', voiceSrc: 'صوت', manualSrc: 'يدوي', scanSrc: 'مسح', expenses: 'المصاريف', byCategory: 'حسب الفئة', privacy: 'الخصوصية', exportData: 'تصدير بياناتي',
};

export const CATEGORY_LABEL: Record<string, { en: string; ar: string }> = {
  oil: { en: 'Oil change', ar: 'تغيير زيت' }, battery: { en: 'Battery', ar: 'بطارية' }, brakes: { en: 'Brakes', ar: 'فرامل' },
  tyres: { en: 'Tyres', ar: 'كفرات' }, ac: { en: 'A/C', ar: 'مكيف' }, engine: { en: 'Engine', ar: 'مكينة' },
  fluids: { en: 'Fluids & transmission', ar: 'سوائل وقير' }, suspension: { en: 'Suspension', ar: 'نظام التعليق' }, other: { en: 'Other', ar: 'أخرى' },
};

type Ctx = { lang: Locale; t: Dict; rtl: boolean; setLang: (l: Locale) => void; ready: boolean; hasChosen: boolean };
const I18n = createContext<Ctx>({ lang: 'en', t: en, rtl: false, setLang: () => {}, ready: false, hasChosen: false });
const KEY = 'autolog.lang';

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Locale>('en');
  const [ready, setReady] = useState(false);
  const [hasChosen, setHasChosen] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => {
      const device: Locale = getLocales()[0]?.languageCode === 'ar' ? 'ar' : 'en';
      setLangState((v as Locale) || device);
      setHasChosen(!!v);
      setReady(true);
    });
  }, []);
  useEffect(() => {
    const rtl = lang === 'ar';
    if (Platform.OS === 'web') {
      if (typeof document !== 'undefined') { document.documentElement.dir = rtl ? 'rtl' : 'ltr'; document.documentElement.lang = lang; }
    } else if (ready && I18nManager.isRTL !== rtl) {
      // Native layout direction only flips after a reload.
      I18nManager.allowRTL(rtl);
      I18nManager.forceRTL(rtl);
    }
  }, [lang, ready]);
  const value = useMemo<Ctx>(() => ({
    lang, t: lang === 'ar' ? ar : en, rtl: lang === 'ar', ready, hasChosen,
    setLang: (l) => { setLangState(l); setHasChosen(true); AsyncStorage.setItem(KEY, l); },
  }), [lang, ready, hasChosen]);
  return <I18n.Provider value={value}>{children}</I18n.Provider>;
}
export const useI18n = () => useContext(I18n);
