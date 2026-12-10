// ============================================================
// كل الأرقام والكلمات اللي بتتحكم في الخدمة في مكان واحد.
// الفلوس هنا: الشيلة الواحدة بكام، للمندوب كام، وللتطبيق كام.
// لو اتغير أي رقم، بيتغير في الشاشات كلها من هنا وبس.
// ============================================================

export const BRAND = 'زبالتي';
// التاجلاين: بيتغير من هنا وبس، وبيظهر في الهيرو والعنوان والوصف وكارت المشاركة والمانيفست
export const DOMAIN = 'zbalty.pages.dev';
export const TAGLINE = 'خلي الزبالة علينا';
export const HANDLE = 'zbalty';

// معرّف عميل جوجل: عام بطبيعته، بيظهر في المتصفح ومش سر.
// مفيش سر ولا متغير بيئة للجوجل: التوكن بيتحقق منه في functions/api/_google.ts
export const GOOGLE_CLIENT_ID =
  '440194888620-9jv6639833lguvn18mnmrqsveu7m07jv.apps.googleusercontent.com';

// عنوان التواصل اللي بيظهر على الموقع (نفس العنوان اللي على موقع هناوي)
export const SUPPORT_EMAIL = 'alhinaawi@gmail.com';
// تاريخ آخر تحديث لصفحتي الخصوصية والشروط، بيتغير لما المحتوى يتغير
export const LEGAL_UPDATED = '10 ديسمبر 2026';

export const MONEY = {
  // الشيلة الواحدة: 10 للمندوب + 2 للتطبيق = 12 على العميل
  collectorPerShila: 10,
  appPerShila: 2,
  customerPerShila: 12,
  // الشيلة الواحدة بتشيل كام كيس
  bagsPerShila: 2,
  // أقصى عدد أكياس في الطلب الواحد
  maxBags: 10,
};

/** عدد الشيلات لعدد الأكياس */
export function shilasFor(bags: number): number {
  return Math.max(1, Math.ceil(bags / MONEY.bagsPerShila));
}

/** اللي العميل بيدفعه */
export function customerTotal(bags: number): number {
  return shilasFor(bags) * MONEY.customerPerShila;
}

/** نصيب المندوب */
export function collectorCut(bags: number): number {
  return shilasFor(bags) * MONEY.collectorPerShila;
}

/** نصيب التطبيق */
export function appCut(bags: number): number {
  return shilasFor(bags) * MONEY.appPerShila;
}

export type SlotId = 'morning' | 'afternoon' | 'evening';

export const SLOTS: { id: SlotId; label: string; hint: string }[] = [
  { id: 'morning', label: 'الصبح', hint: 'من 8 الصبح لـ 12' },
  { id: 'afternoon', label: 'بعد الضهر', hint: 'من 12 لـ 4' },
  { id: 'evening', label: 'بالليل', hint: 'من 4 لـ 8' },
];

export const STATUS_LABELS: Record<string, string> = {
  new: 'وصلنا الطلب',
  accepted: 'المندوب شافه',
  onway: 'في الطريق',
  done: 'اتشالت',
  cancelled: 'ملغي',
};

export const PHONE_RE = /^01[0125][0-9]{8}$/;
