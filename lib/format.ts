const AR_MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

const AR_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

/** أرقام إنجليزي دايمًا */
export function num(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function dayLabel(iso: string): string {
  const today = isoDate(new Date());
  const t = new Date();
  t.setDate(t.getDate() + 1);
  const tomorrow = isoDate(t);
  const d = new Date(`${iso}T12:00:00`);
  const base = `${AR_DAYS[d.getDay()]} ${num(d.getDate())} ${AR_MONTHS[d.getMonth()]}`;
  if (iso === today) return `النهاردة، ${base}`;
  if (iso === tomorrow) return `بكرة، ${base}`;
  return base;
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'دلوقتي';
  if (mins < 60) return `قبل ${num(mins)} دقيقة`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `قبل ${num(hours)} ساعة`;
  const days = Math.round(hours / 24);
  return `قبل ${num(days)} يوم`;
}

export function nextDays(count: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    out.push(isoDate(d));
  }
  return out;
}

/** كيس واحد، أكياس من 2 لـ 10، وكيس من 11 وطالع */
export function sacksLabel(n: number): string {
  if (n === 1) return 'كيس واحد';
  if (n >= 2 && n <= 10) return `${num(n)} أكياس`;
  return `${num(n)} كيس`;
}
