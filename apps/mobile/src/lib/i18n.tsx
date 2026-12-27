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
  period: 'Period', allCars: 'All cars', thisYear: 'This year', last12: 'Last 12 months', allTime: 'All time', byVehicle: 'By vehicle', byWorkshop: 'By workshop', monthly: 'Monthly spend', visits: 'visits', records: 'records', total: 'Total', noSpend: 'No costs logged in this period.',
  addReminder: 'Add reminder', reminderTitle: 'What to remind you about', dueKm: 'Due at odometer (km)', dueDate: 'Due date (YYYY-MM-DD)', dueEither: 'Set a mileage, a date, or both.', completed: 'Completed', noReminders: 'No reminders. Saving a record creates them automatically.', noWarranties: 'No warranties yet. Mention the warranty when you log a part.', undo: 'Undo',
  invoice: 'Invoice', attachInvoice: 'Attach invoice photo', takePhoto: 'Take photo', fromLibrary: 'Choose from library', vatIncl: 'Total incl. 15% VAT', netAmount: 'Amount before VAT', vatAmount: 'VAT 15%', invoices: 'Invoices', noInvoice: 'No invoice attached.', scanNote: 'Automatic reading of invoice fields arrives with cloud sync.',
  mileageHistory: 'Mileage history', avgPerMonth: 'Average per month', editRecord: 'Edit record',
  lastTime: 'Last time', notFound: 'I couldn’t find a matching record.', openRecord: 'Open record', ago: 'ago', daysAgoUnit: 'days',
  obVehicleTitle: 'Add your first car', obMileageTitle: 'What does the odometer say?', obMileageHint: 'Used for oil-change and service reminders. You can update it any time.', obVoiceTitle: 'Log by talking', obVoiceBody: 'After a service, tap the mic and say what was done, the mileage and the cost. AutoLog fills in the record, the warranty and the next reminder. You always check before saving.', obNotifTitle: 'Get reminders', obNotifBody: 'We’ll remind you before services are due and before warranties end.', allow: 'Allow notifications', notNow: 'Not now', next: 'Next', skip: 'Skip', finish: 'Finish',
  notifService: 'Service due', notifWarranty: 'Warranty ending soon',
  activeCar: 'Active car', switchCar: 'Switch', odometerShort: 'Odometer', warrActive: 'Warranties', attention: 'Needs attention', seeAll: 'See all', quick: 'Quick actions', scanInv: 'Scan invoice', retry: 'Retry',
  maint: 'Maintenance', maintenance: 'Maintenance', repair: 'Repair', repairs: 'Repairs', history: 'History', schedule: 'Service schedule', customRem: 'Custom reminder', noOverdue: 'Nothing overdue.', all: 'All',
  onTrack: 'On track', noHistory: 'No record yet', every: 'Every', or: 'or', months: 'months', lastDone: 'Last done', nextDue: 'Next due',
  scheduleNote: 'Recommended for Saudi driving conditions: whichever comes first, distance or time. Based on your records for this car.',
  ksaWhy: 'Why shorter intervals in KSA?', ksaWhyBody: 'Manufacturers treat sustained heat above 40°C, dust and stop-and-go traffic as “severe” use. Oil breaks down faster, batteries often last only 2 to 3 summers, and A/C works year-round, so the severe schedule applies to most cars here. Always check your owner’s manual.',
  recurring: 'Recurring problems', recurringBody: 'Repaired {n} times in the last 12 months. Worth asking a workshop for a root-cause diagnosis.', noRepairs: 'No repairs logged. Use “Repair” when something broke, so recurring problems show up here.',
  search: 'Search', searchHint: 'Title, workshop, part…', noMatch: 'No records match these filters.',
  brand: 'Brand', starts: 'Starts', coverage: 'Coverage', remindMe: 'Remind me before it ends', claimHelp: 'Making a claim', claimHelpBody: 'Take the invoice and the part’s warranty card to the workshop or dealer that sold it. Under Saudi consumer-protection rules the seller handles the claim, so keep the invoice photo attached to the record.',
  avg: 'avg', notifs: 'Notifications', allClear: 'All clear. Nothing is due or expiring.', notifsNote: 'This list updates from your reminders, documents and warranties.',
  settings: 'Settings', appearance: 'Appearance', system: 'System', light: 'Light', dark: 'Dark', nMaint: 'Service reminders', nWar: 'Warranty endings', nDocs: 'Document expiry', webNotifNote: 'Phone alerts work in the iOS and Android apps. On the web, check this screen or Home.',
  units: 'Units', distance: 'Distance', currency: 'Currency', privacyLocal: 'Your data is stored only on this device. Nothing is sent to a server.', privacyCloud: 'Your data is stored in your private account. Only you can read it. Voice recordings are transcribed and not stored; the text is saved with the record.',
  wipe: 'Delete all my data', wipeConfirm: 'This deletes every car, record, reminder and document. It can’t be undone.',
  editProfile: 'Edit profile', fullName: 'Full name', mobile: 'Mobile (optional)', mobileBad: 'Use a Saudi mobile number, e.g. 05X XXX XXXX', city: 'City', driver: 'Driver', support: 'Help & support', cloudNote: 'Synced to your account.',
  scanIntro: 'Take a photo of the workshop invoice, then check the details below. Automatic reading of the invoice arrives with cloud sync.',
  faq: [
    ['How does voice logging work?', 'Tap the mic and say what was done, the mileage and the cost, in Saudi Arabic or English. AutoLog fills in the record and you check it before saving.'],
    ['Where is my data stored?', 'Without an account it stays on this device only. With an account it is stored in your private, encrypted account and syncs between devices.'],
    ['Why are reminders sooner than my manual says?', 'Saudi heat and dust count as severe use. See Maintenance → Service schedule for the intervals AutoLog uses.'],
    ['Can I move my car’s history when I sell it?', 'Export your data from Profile today. Transfer to the new owner’s account is planned.'],
  ] as [string, string][],
  explore: 'Explore', exploreSub: 'See what fixed the same problem for other drivers, and where.', sampleBanner: 'Sample data: workshops, cases, prices and reviews here are fictional until the community launches.', sampleMap: 'Sample map · positions are illustrative',
  describeProblem: 'Describe the problem', problemPh: 'e.g. rattle on cold start, A/C blowing warm', findFixes: 'Find fixes', noProblemMatch: 'No matching problem in the sample set yet. Try “rattle”, “A/C” or “brakes”.',
  carFixes: 'Car fixes', carFixesSub: 'What worked, by symptom', community: 'Community', communitySub: 'Repair cases from drivers', workshops: 'Workshops', workshopsSub: 'Ratings, specialties, prices', costCompare: 'Cost comparison', costCompareSub: 'Price ranges by workshop',
  trending: 'Common problems', casesN: 'cases', resolved: 'Resolved', partly: 'Partly resolved', notResolved: 'Not resolved', median: 'median', causes: 'Likely causes', priceRange: 'Price of a successful fix', failedSpend: 'Spent on fixes that didn’t work', noCases: 'No cases yet.', findWorkshop: 'Find a workshop',
  repairCase: 'Repair case', outcome: 'Outcome', recurrence: 'Since then', evidence: 'Evidence', downtime: 'Time in workshop', sameDay: 'Same day', dealer: 'Authorised dealer', helpful: 'Helpful', savedOn: 'Saved ✓', similarCases: 'Similar cases', yours: 'You',
  newest: 'Newest', mostHelpful: 'Most helpful', shareHint: 'Fixed something? Open a repair record and tap “Share as case” to help other drivers.',
  list: 'List', map: 'Map', fitsMy: 'Works on', budget: 'Budget', nearest: 'Nearest', topRated: 'Top rated', cheapest: 'Cheapest', noWorkshops: 'No workshops match these filters.', reset: 'Reset filters', verified: 'Verified',
  requestBooking: 'Request booking', writeReview: 'Write review', bookingPending: 'Your booking requests', overview: 'Overview', reviewsN: 'reviews', prices: 'Prices', hours: 'Hours', phone: 'Phone', samplePhone: 'Not shown for sample workshops', expertise: 'Makes', specialties: 'Specialties', noReviews: 'No reviews yet.', invoiceVerified: 'Invoice verified', range: 'Range', basedOn: 'Based on', noPrices: 'No price data yet.',
  yourRating: 'Your rating', whatWent: 'What went well?', reviewTags: ['Fair price', 'Honest diagnosis', 'On time', 'Explained the work', 'Showed old parts', 'Clean'] as string[], reviewText: 'Your review (optional)', submit: 'Submit',
  reviewLocalNote: 'Saved on this device for now. Reviews go public, linked to your invoice, when accounts launch.', reviewPublicNote: 'Your review is public. Your name and plate are never shown.',
  day: 'Day', time: 'Time', bookingSampleNote: 'Sample workshop: this request is saved on your device and is not sent to anyone.', bookingNote: 'The workshop confirms by SMS or call.',
  costsNote: 'Ranges use successful, invoice-backed fixes only (sample data for now).', saved: 'Saved', noSaved: 'Nothing saved yet. Save workshops and cases to find them here.',
  shareCase: 'Share as case', problemType: 'Problem', otherProblem: 'Other', showWs: 'Show workshop', showCost: 'Show cost', anonNote: 'Your plate, name and contact details are never shared. Cases show your car model, mileage and outcome.', publishLocalNote: 'For now it appears only on this device. It will be published when the community launches.', publishBtn: 'Share case',
  specs: { engine: 'Engine', transmission: 'Transmission', timing: 'Timing & VCT', oil: 'Oil service', battery: 'Batteries', brakes: 'Brakes', ac: 'A/C', hybrid: 'Hybrid', electrical: 'Electrical', tyres: 'Tyres', suspension: 'Suspension', offroad: 'Off-road' } as Record<string, string>,
  createAcc: 'Create account', password: 'Password', newPassword: 'New password', forgot: 'Forgot password?', resetPassword: 'Reset password', emailMeCode: 'Email me a sign-in code instead', usePassword: 'Use my password instead',
  withGoogle: 'Continue with Google', withApple: 'Continue with Apple', orWord: 'or', noAcc: 'No account yet?', haveAcc: 'Already have an account?', back: 'Back',
  checkEmail: 'Check your email', signupCodeSent: 'We sent a 6-digit code to', resendCode: 'Send the code again', codeResent: 'Code sent again', setPassword: 'Set new password',
  forgotIntro: 'Enter your account email. We’ll send a 6-digit code so you can choose a new password.', resetCodeSent: 'If an account exists for this email, a code is on its way. It expires in 1 hour.',
  signupNote: 'Your mobile is used for workshop bookings later; it is never shown publicly. Your cars and records stay private to your account.',
  accountsSoon: 'Accounts are coming soon', accountsSoonBody: 'Sign-in and cloud sync aren’t switched on yet. You can use every feature now; your data is saved on this device and you’ll be offered to move it into your account when accounts launch.',
  pwRule: { length: 'At least 8 characters', letter: 'Contains a letter', number: 'Contains a number' },
  authErr: { badCredentials: 'Email or password is incorrect.', notConfirmed: 'Please confirm your email first. Check your inbox for the code.', exists: 'An account with this email already exists. Sign in instead.', rateLimited: 'Too many attempts. Wait a minute and try again.', offline: 'No connection. Check your internet and try again.', weakPassword: 'Choose a stronger password.', badCode: 'That code is wrong or has expired.', generic: 'Something went wrong. Please try again.' },
  voiceUnsupported: 'This browser can’t turn speech into text. Use Chrome, Edge or Safari, or type below.', voiceTypeOnly: 'Typing only on this device', noSpeech: 'I didn’t catch anything. Tap the mic and speak a little louder.', speechFailed: 'Speech recognition stopped. Try again or type below.',
  soundsLikeProblem: 'Sounds like a problem', seeFixes: 'See what fixed it for others', problemNoMatch: 'That sounds like a car problem. Describe it in Explore to see what fixed it for others.',
  browserSpeechNote: 'Speech is converted to text by your browser’s speech service (Google in Chrome, Apple in Safari). AutoLog then reads it on this device; nothing is stored on our servers.',
  trySaying: 'Try saying', voiceExamples: ['Changed the oil today at 140,000 km, Mobil 1 5W-30, 280 riyals.', 'New battery, ACDelco, 450 riyals, two years warranty.', 'When did I last change the oil?', 'There’s a rattle on cold start.'] as string[],
  documents: 'Documents', addDocument: 'Add document', editDocument: 'Edit document', noDocuments: 'No documents yet. Add your Istimara, insurance and Fahas so you never miss a renewal.',
  docKind: 'Document', docLabel: 'Name', docNumber: 'Number (optional)', docProvider: 'Insurer / centre (optional)', expiryDate: 'Expiry date (YYYY-MM-DD)', valid: 'Valid', expiresOn: 'Expires', driverDoc: 'Driver (not tied to a car)',
  notifDocSoon: 'Renewal coming up', notifDocToday: 'Expires today', inDays: 'in {n} days', docRenewHint: 'Istimara and licence renew through Absher. Fahas needs a booked appointment, and the Istimara can’t renew without a valid Fahas and insurance.',
  createAccount: 'Create account to sync', moveTitle: 'Data on this device', moveBody: '{v} cars and {r} records are saved on this device only. Move them into your account so they sync and are backed up.', moveNow: 'Move to my account', moving: 'Moving…', moveDone: 'Moved {v} cars and {r} records.', moveInvoiceFail: '{n} invoice photos could not be uploaded; they are still on this device.', keepLocal: 'Not now',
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
  period: 'الفترة', allCars: 'كل السيارات', thisYear: 'هالسنة', last12: 'آخر ١٢ شهر', allTime: 'الكل', byVehicle: 'حسب السيارة', byWorkshop: 'حسب الورشة', monthly: 'المصروف الشهري', visits: 'زيارات', records: 'سجلات', total: 'المجموع', noSpend: 'ما فيه تكاليف في هالفترة.',
  addReminder: 'أضف تذكير', reminderTitle: 'وش نذكرك فيه', dueKm: 'على العداد (كم)', dueDate: 'تاريخ الاستحقاق (YYYY-MM-DD)', dueEither: 'حدد ممشى أو تاريخ أو الاثنين.', completed: 'منجزة', noReminders: 'ما فيه تذكيرات. حفظ السجل يسويها تلقائياً.', noWarranties: 'ما فيه ضمانات. اذكر الضمان لما تسجل القطعة.', undo: 'تراجع',
  invoice: 'الفاتورة', attachInvoice: 'أرفق صورة الفاتورة', takePhoto: 'صوّر', fromLibrary: 'اختر من الصور', vatIncl: 'الإجمالي شامل الضريبة ١٥٪', netAmount: 'المبلغ قبل الضريبة', vatAmount: 'ضريبة القيمة المضافة ١٥٪', invoices: 'الفواتير', noInvoice: 'ما فيه فاتورة مرفقة.', scanNote: 'القراءة التلقائية للفاتورة تجي مع المزامنة السحابية.',
  mileageHistory: 'سجل الممشى', avgPerMonth: 'المعدل الشهري', editRecord: 'تعديل السجل',
  lastTime: 'آخر مرة', notFound: 'ما لقيت سجل مطابق.', openRecord: 'افتح السجل', ago: 'قبل', daysAgoUnit: 'يوم',
  obVehicleTitle: 'أضف سيارتك الأولى', obMileageTitle: 'كم العداد الحين؟', obMileageHint: 'نستخدمه لتذكيرات الزيت والصيانة. تقدر تحدثه أي وقت.', obVoiceTitle: 'سجّل بالكلام', obVoiceBody: 'بعد الصيانة اضغط المايك وقل وش انسوى والممشى والتكلفة. أوتولوق يعبي السجل والضمان والتذكير الجاي، وأنت تراجع قبل الحفظ.', obNotifTitle: 'خلك على اطلاع', obNotifBody: 'نذكرك قبل موعد الصيانة وقبل ما ينتهي الضمان.', allow: 'فعّل الإشعارات', notNow: 'مو الحين', next: 'التالي', skip: 'تخطي', finish: 'إنهاء',
  notifService: 'موعد صيانة', notifWarranty: 'الضمان قرب ينتهي',
  activeCar: 'السيارة الحالية', switchCar: 'تبديل', odometerShort: 'العداد', warrActive: 'الضمانات', attention: 'يحتاج انتباهك', seeAll: 'عرض الكل', quick: 'إجراءات سريعة', scanInv: 'صوّر فاتورة', retry: 'إعادة المحاولة',
  maint: 'الصيانة', maintenance: 'صيانة', repair: 'إصلاح', repairs: 'الإصلاحات', history: 'السجل', schedule: 'جدول الصيانة', customRem: 'تذكير مخصص', noOverdue: 'ما فيه شي متأخر.', all: 'الكل',
  onTrack: 'تمام', noHistory: 'ما فيه سجل', every: 'كل', or: 'أو', months: 'شهر', lastDone: 'آخر مرة', nextDue: 'الموعد الجاي',
  scheduleNote: 'مناسب لظروف القيادة في السعودية: أيهما أقرب، المسافة أو المدة. محسوب من سجلات هالسيارة.',
  ksaWhy: 'ليش المدد أقصر في السعودية؟', ksaWhyBody: 'الشركات تعتبر الحرارة فوق ٤٠ والغبار والزحمة استخدام “شاق”. الزيت يخرب أسرع، والبطارية غالباً تعيش صيفين إلى ثلاثة، والمكيف شغال طول السنة، فالجدول الشاق ينطبق على أغلب السيارات هنا. راجع دليل سيارتك دائماً.',
  recurring: 'مشاكل متكررة', recurringBody: 'تصلحت {n} مرات خلال آخر ١٢ شهر. يستاهل تطلب من الورشة تشخيص السبب الأساسي.', noRepairs: 'ما فيه إصلاحات. اختر “إصلاح” إذا خرب شي، عشان تبان المشاكل المتكررة هنا.',
  search: 'بحث', searchHint: 'العنوان، الورشة، القطعة…', noMatch: 'ما فيه سجلات تطابق الفلاتر.',
  brand: 'الماركة', starts: 'يبدأ', coverage: 'مدة الضمان', remindMe: 'ذكرني قبل ما ينتهي', claimHelp: 'طريقة المطالبة', claimHelpBody: 'خذ الفاتورة وكرت الضمان للورشة أو الوكالة اللي باعتك القطعة. حسب أنظمة حماية المستهلك البائع هو المسؤول عن المطالبة، فخل صورة الفاتورة مرفقة بالسجل.',
  avg: 'متوسط', notifs: 'التنبيهات', allClear: 'كل شي تمام. ما فيه شي مستحق أو قرب ينتهي.', notifsNote: 'هالقائمة تتحدث من تذكيراتك ووثائقك وضماناتك.',
  settings: 'الإعدادات', appearance: 'المظهر', system: 'حسب الجهاز', light: 'فاتح', dark: 'داكن', nMaint: 'تذكيرات الصيانة', nWar: 'انتهاء الضمانات', nDocs: 'انتهاء الوثائق', webNotifNote: 'تنبيهات الجوال تشتغل في تطبيق iOS وأندرويد. في المتصفح تابع هالصفحة أو الرئيسية.',
  units: 'الوحدات', distance: 'المسافة', currency: 'العملة', privacyLocal: 'بياناتك محفوظة على هالجهاز بس. ما ينرسل شي لأي سيرفر.', privacyCloud: 'بياناتك محفوظة في حسابك الخاص، وما يقدر يشوفها غيرك. التسجيلات الصوتية تتحول لنص وما تنحفظ، والنص ينحفظ مع السجل.',
  wipe: 'احذف كل بياناتي', wipeConfirm: 'بينحذف كل السيارات والسجلات والتذكيرات والوثائق. ما تقدر ترجعها.',
  editProfile: 'تعديل الملف', fullName: 'الاسم الكامل', mobile: 'الجوال (اختياري)', mobileBad: 'اكتب رقم جوال سعودي، مثل 05X XXX XXXX', city: 'المدينة', driver: 'سائق', support: 'المساعدة والدعم', cloudNote: 'متزامن مع حسابك.',
  scanIntro: 'صوّر فاتورة الورشة، وبعدين راجع التفاصيل تحت. القراءة التلقائية للفاتورة تجي مع المزامنة السحابية.',
  faq: [
    ['كيف يشتغل التسجيل بالصوت؟', 'اضغط المايك وقل وش انسوى والعداد والتكلفة، باللهجة السعودية أو بالإنجليزي. أوتولوق يعبي السجل وأنت تراجعه قبل الحفظ.'],
    ['وين تنحفظ بياناتي؟', 'بدون حساب تبقى على هالجهاز بس. مع الحساب تنحفظ في حسابك الخاص المشفّر وتتزامن بين أجهزتك.'],
    ['ليش التذكيرات أبكر من دليل السيارة؟', 'حرارة وغبار السعودية تعتبر استخدام شاق. شوف الصيانة ← جدول الصيانة للمدد اللي يستخدمها أوتولوق.'],
    ['أقدر أنقل تاريخ السيارة إذا بعتها؟', 'صدّر بياناتك من حسابي اليوم. النقل لحساب المالك الجديد مخطط له.'],
  ],
  explore: 'استكشف', exploreSub: 'شوف وش صلّح نفس المشكلة عند غيرك، ووين.', sampleBanner: 'بيانات تجريبية: الورش والحالات والأسعار والتقييمات هنا وهمية لين يطلق المجتمع.', sampleMap: 'خريطة تجريبية · المواقع توضيحية',
  describeProblem: 'وش المشكلة؟', problemPh: 'مثل: طقطقة وقت التشغيل، المكيف يطلع حار', findFixes: 'دوّر الحلول', noProblemMatch: 'ما لقينا مشكلة مطابقة في البيانات التجريبية. جرب “طقطقة” أو “مكيف” أو “فرامل”.',
  carFixes: 'حلول السيارات', carFixesSub: 'وش نفع، حسب العَرَض', community: 'المجتمع', communitySub: 'حالات إصلاح من السواقين', workshops: 'الورش', workshopsSub: 'تقييمات وتخصصات وأسعار', costCompare: 'مقارنة الأسعار', costCompareSub: 'نطاق الأسعار حسب الورشة',
  trending: 'مشاكل شائعة', casesN: 'حالة', resolved: 'انحلت', partly: 'انحلت جزئياً', notResolved: 'ما انحلت', median: 'الوسيط', causes: 'الأسباب المحتملة', priceRange: 'سعر الإصلاح الناجح', failedSpend: 'انصرف على حلول ما نفعت', noCases: 'ما فيه حالات.', findWorkshop: 'دوّر ورشة',
  repairCase: 'حالة إصلاح', outcome: 'النتيجة', recurrence: 'من بعدها', evidence: 'الإثبات', downtime: 'المدة في الورشة', sameDay: 'نفس اليوم', dealer: 'وكالة معتمدة', helpful: 'مفيد', savedOn: 'محفوظ ✓', similarCases: 'حالات مشابهة', yours: 'أنت',
  newest: 'الأحدث', mostHelpful: 'الأكثر فائدة', shareHint: 'صلّحت شي؟ افتح سجل الإصلاح واضغط “شارك كحالة” عشان تفيد غيرك.',
  list: 'قائمة', map: 'خريطة', fitsMy: 'تشتغل على', budget: 'اقتصادي', nearest: 'الأقرب', topRated: 'الأعلى تقييم', cheapest: 'الأرخص', noWorkshops: 'ما فيه ورش تطابق الفلاتر.', reset: 'مسح الفلاتر', verified: 'موثّقة',
  requestBooking: 'اطلب موعد', writeReview: 'اكتب تقييم', bookingPending: 'طلبات المواعيد', overview: 'نظرة عامة', reviewsN: 'تقييم', prices: 'الأسعار', hours: 'الدوام', phone: 'الجوال', samplePhone: 'ما يظهر للورش التجريبية', expertise: 'الماركات', specialties: 'التخصصات', noReviews: 'ما فيه تقييمات.', invoiceVerified: 'فاتورة موثقة', range: 'النطاق', basedOn: 'بناءً على', noPrices: 'ما فيه بيانات أسعار.',
  yourRating: 'تقييمك', whatWent: 'وش عجبك؟', reviewTags: ['سعر معقول', 'تشخيص صادق', 'في الموعد', 'شرحوا الشغل', 'وروني القطع القديمة', 'نظافة'], reviewText: 'تقييمك (اختياري)', submit: 'إرسال',
  reviewLocalNote: 'محفوظ على هالجهاز حالياً. التقييمات تصير عامة ومربوطة بفاتورتك لما تطلق الحسابات.', reviewPublicNote: 'تقييمك عام. اسمك ولوحتك ما تظهر أبداً.',
  day: 'اليوم', time: 'الوقت', bookingSampleNote: 'ورشة تجريبية: الطلب ينحفظ على جهازك وما ينرسل لأحد.', bookingNote: 'الورشة تأكد برسالة أو اتصال.',
  costsNote: 'النطاقات من إصلاحات ناجحة بفواتير فقط (بيانات تجريبية حالياً).', saved: 'المحفوظات', noSaved: 'ما حفظت شي. احفظ ورش وحالات عشان تلقاها هنا.',
  shareCase: 'شارك كحالة', problemType: 'المشكلة', otherProblem: 'أخرى', showWs: 'اعرض الورشة', showCost: 'اعرض التكلفة', anonNote: 'لوحتك واسمك ورقمك ما تنشر أبداً. الحالة تعرض موديل السيارة والعداد والنتيجة.', publishLocalNote: 'حالياً تظهر على هالجهاز بس، وتنشر لما يطلق المجتمع.', publishBtn: 'شارك الحالة',
  specs: { engine: 'المكينة', transmission: 'القير', timing: 'التوقيت والكامات', oil: 'الزيوت', battery: 'البطاريات', brakes: 'الفرامل', ac: 'المكيف', hybrid: 'الهايبرد', electrical: 'الكهرباء', tyres: 'الكفرات', suspension: 'التعليق', offroad: 'الطرق الوعرة' },
  createAcc: 'إنشاء حساب', password: 'كلمة المرور', newPassword: 'كلمة مرور جديدة', forgot: 'نسيت كلمة المرور؟', resetPassword: 'استعادة كلمة المرور', emailMeCode: 'أرسل لي رمز دخول بالبريد', usePassword: 'استخدم كلمة المرور',
  withGoogle: 'المتابعة مع Google', withApple: 'المتابعة مع Apple', orWord: 'أو', noAcc: 'ما عندك حساب؟', haveAcc: 'عندك حساب؟', back: 'رجوع',
  checkEmail: 'شيّك بريدك', signupCodeSent: 'أرسلنا رمز من ٦ أرقام إلى', resendCode: 'أرسل الرمز مرة ثانية', codeResent: 'انرسل الرمز مرة ثانية', setPassword: 'احفظ كلمة المرور',
  forgotIntro: 'اكتب بريد حسابك، ونرسل لك رمز من ٦ أرقام عشان تختار كلمة مرور جديدة.', resetCodeSent: 'إذا فيه حساب بهالبريد، الرمز في الطريق. ينتهي بعد ساعة.',
  signupNote: 'جوالك نستخدمه لاحقاً لمواعيد الورش، وما يظهر لأحد. سياراتك وسجلاتك خاصة بحسابك.',
  accountsSoon: 'الحسابات قريباً', accountsSoonBody: 'تسجيل الدخول والمزامنة السحابية ما تفعّلت للحين. تقدر تستخدم كل المزايا الحين، وبياناتك تنحفظ على هالجهاز، ولما تطلق الحسابات بنعرض عليك تنقلها لحسابك.',
  pwRule: { length: '٨ أحرف على الأقل', letter: 'فيها حرف', number: 'فيها رقم' },
  authErr: { badCredentials: 'البريد أو كلمة المرور غلط.', notConfirmed: 'أكّد بريدك أول. شيّك الرمز في بريدك.', exists: 'فيه حساب بهالبريد. سجّل دخول بدالها.', rateLimited: 'محاولات كثيرة. انتظر دقيقة وجرب.', offline: 'ما فيه اتصال. تأكد من الإنترنت وجرب.', weakPassword: 'اختر كلمة مرور أقوى.', badCode: 'الرمز غلط أو انتهى.', generic: 'صار خطأ. جرب مرة ثانية.' },
  voiceUnsupported: 'هالمتصفح ما يحوّل الكلام لنص. استخدم Chrome أو Edge أو Safari، أو اكتب تحت.', voiceTypeOnly: 'الكتابة فقط على هالجهاز', noSpeech: 'ما سمعت شي. اضغط المايك وتكلم أعلى شوي.', speechFailed: 'وقف التعرف على الكلام. جرب مرة ثانية أو اكتب تحت.',
  soundsLikeProblem: 'يبدو إنها مشكلة', seeFixes: 'شوف وش صلّحها عند غيرك', problemNoMatch: 'يبدو إنها مشكلة في السيارة. اوصفها في استكشف وشوف وش صلّحها عند غيرك.',
  browserSpeechNote: 'الكلام يتحول لنص عن طريق خدمة المتصفح (Google في Chrome، وApple في Safari). بعدها أوتولوق يقرأه على جهازك، وما ينحفظ شي على سيرفراتنا.',
  trySaying: 'جرّب تقول', voiceExamples: ['غيرت الزيت اليوم على ١٤٠ ألف، موبيل ون خمسة ثلاثين، بـ ٢٨٠ ريال.', 'بطارية جديدة اي سي ديلكو بـ ٤٥٠ ريال وضمان سنتين.', 'متى آخر مرة غيرت الزيت؟', 'فيه طقطقة وقت التشغيل البارد.'],
  documents: 'الوثائق', addDocument: 'أضف وثيقة', editDocument: 'تعديل الوثيقة', noDocuments: 'ما فيه وثائق. أضف الاستمارة والتأمين والفحص الدوري عشان ما يفوتك تجديد.',
  docKind: 'الوثيقة', docLabel: 'الاسم', docNumber: 'الرقم (اختياري)', docProvider: 'شركة التأمين / المركز (اختياري)', expiryDate: 'تاريخ الانتهاء (YYYY-MM-DD)', valid: 'سارية', expiresOn: 'تنتهي', driverDoc: 'للسائق (مو مرتبطة بسيارة)',
  notifDocSoon: 'قرب موعد التجديد', notifDocToday: 'تنتهي اليوم', inDays: 'بعد {n} يوم', docRenewHint: 'الاستمارة والرخصة تتجدد من أبشر. الفحص الدوري يحتاج موعد، والاستمارة ما تتجدد إلا بفحص وتأمين ساريين.',
  createAccount: 'أنشئ حساب للمزامنة', moveTitle: 'بيانات على هالجهاز', moveBody: '{v} سيارات و{r} سجلات محفوظة على هالجهاز بس. انقلها لحسابك عشان تتزامن وتنحفظ.', moveNow: 'انقلها لحسابي', moving: 'جاري النقل…', moveDone: 'تم نقل {v} سيارات و{r} سجلات.', moveInvoiceFail: '{n} صور فواتير ما انرفعت، وباقية على هالجهاز.', keepLocal: 'مو الحين',
};

export const CATEGORY_LABEL: Record<string, { en: string; ar: string }> = {
  oil: { en: 'Oil change', ar: 'تغيير زيت' }, battery: { en: 'Battery', ar: 'بطارية' }, brakes: { en: 'Brakes', ar: 'فرامل' },
  tyres: { en: 'Tyres', ar: 'كفرات' }, ac: { en: 'A/C', ar: 'مكيف' }, engine: { en: 'Engine', ar: 'مكينة' },
  fluids: { en: 'Fluids & transmission', ar: 'سوائل وقير' }, suspension: { en: 'Suspension', ar: 'نظام التعليق' }, other: { en: 'Other', ar: 'أخرى' },
};

export const DOC_LABEL: Record<string, { en: string; ar: string }> = {
  registration: { en: 'Registration (Istimara)', ar: 'الاستمارة' }, insurance: { en: 'Insurance', ar: 'التأمين' },
  inspection: { en: 'MVPI inspection (Fahas)', ar: 'الفحص الدوري' }, license: { en: 'Driving licence', ar: 'رخصة القيادة' }, other: { en: 'Other', ar: 'أخرى' },
};
/** Fills {name} placeholders. */
export const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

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
