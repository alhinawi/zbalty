'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2, Minus, Plus, Wallet } from 'lucide-react';
import { MONEY, PHONE_RE, SLOTS, collectorCut, customerTotal, shilasFor } from '@/lib/config';
import { dayLabel, nextDays, num } from '@/lib/format';
import { createPickup } from '@/lib/api';
import { saveId, savePhone } from '@/lib/storage';
import { me } from '@/lib/auth';

export default function RequestPage() {
  const router = useRouter();
  const days = useMemo(() => nextDays(3), []);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [date, setDate] = useState(days[0]);
  const [slot, setSlot] = useState(SLOTS[0].id as string);
  const [bags, setBags] = useState(1);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    me()
      .then(({ user }) => {
        if (!user) return;
        setName((v) => v || user.name);
        setPhone((v) => v || user.phone);
        setArea((v) => v || user.area);
        setAddress((v) => v || user.address);
      })
      .catch(() => {});
  }, []);

  const shilas = shilasFor(bags);
  const total = customerTotal(bags);
  const collector = collectorCut(bags);

  function validate() {
    const e: Record<string, string> = {};
    if (name.trim().length < 3) e.name = 'اكتب اسمك بالكامل';
    if (!PHONE_RE.test(phone.trim())) e.phone = 'رقم الموبايل لازم يبقى 11 رقم ويبدأ ب 01';
    if (area.trim().length < 2) e.area = 'اكتب المنطقة أو القرية';
    if (address.trim().length < 5) e.address = 'اكتب الشارع ووصف البيت';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setSending(true);
    try {
      const { pickup } = await createPickup({
        name: name.trim(),
        phone: phone.trim(),
        area: area.trim(),
        address: address.trim(),
        landmark: landmark.trim() || undefined,
        date,
        slot,
        bags,
        notes: notes.trim() || undefined,
      });
      saveId(pickup.id);
      savePhone(phone.trim());
      router.push(`/track/?id=${pickup.id}`);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'حصلت مشكلة، جرب تاني');
      setSending(false);
    }
  }

  return (
    <main className="page stack">
      <div>
        <h1 className="h1">اطلب شيلة</h1>
        <p className="meta">املأ البيانات وهنوصلك في الميعاد اللي تختاره.</p>
      </div>

      <form onSubmit={submit} className="stack">
        <div className="card stack">
          <div className="field">
            <label className="label" htmlFor="name">الاسم</label>
            <input
              id="name"
              className={errors.name ? 'input is-invalid' : 'input'}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="اسمك اللي هننده بيه"
              autoComplete="name"
            />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          <div className="field">
            <label className="label" htmlFor="phone">رقم الموبايل</label>
            <input
              id="phone"
              className={errors.phone ? 'input is-invalid' : 'input'}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, '').slice(0, 11))}
              placeholder="01xxxxxxxxx"
              inputMode="numeric"
              autoComplete="tel"
              dir="ltr"
              style={{ textAlign: 'right' }}
            />
            {errors.phone && <span className="error-text">{errors.phone}</span>}
            <span className="hint">هنكلمك عليه لما نستلم الطلب.</span>
          </div>
        </div>

        <div className="card stack">
          <div className="field">
            <label className="label" htmlFor="area">المنطقة أو القرية</label>
            <input
              id="area"
              className={errors.area ? 'input is-invalid' : 'input'}
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="مثال: منية سندوب"
            />
            {errors.area && <span className="error-text">{errors.area}</span>}
          </div>

          <div className="field">
            <label className="label" htmlFor="address">الشارع ووصف البيت</label>
            <input
              id="address"
              className={errors.address ? 'input is-invalid' : 'input'}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="اسم الشارع، رقم البيت، الدور"
            />
            {errors.address && <span className="error-text">{errors.address}</span>}
          </div>

          <div className="field">
            <label className="label" htmlFor="landmark">علامة مميزة (اختياري)</label>
            <input
              id="landmark"
              className="input"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="جنب جامع، قصاد بقالة، جنب مدرسة"
            />
          </div>
        </div>

        <div className="card stack">
          <div className="field">
            <span className="label">اليوم</span>
            <div className="row flex-wrap gap-2">
              {days.map((d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => setDate(d)}
                  className={d === date ? 'btn btn-primary min-h-10 px-3 text-[13px]' : 'btn btn-outline min-h-10 px-3 text-[13px]'}
                >
                  {dayLabel(d)}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span className="label">الميعاد</span>
            <div className="stack !gap-2">
              {SLOTS.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => setSlot(s.id)}
                  className={
                    s.id === slot
                      ? 'btn btn-primary justify-between px-4'
                      : 'btn btn-outline justify-between px-4'
                  }
                >
                  <span>{s.label}</span>
                  <span className="text-[13px] font-medium opacity-80">{s.hint}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="card stack">
          <div className="row justify-between">
            <span className="label">عدد الأكياس</span>
            <div className="row gap-3">
              <button
                type="button"
                aria-label="كيس أقل"
                onClick={() => setBags((n) => Math.max(1, n - 1))}
                className="grid h-11 w-11 place-items-center rounded-full border border-[color:var(--color-line)] bg-[color:var(--surface)] text-[color:var(--fg)]"
              >
                <Minus size={16} />
              </button>
              <span className="min-w-8 text-center text-[20px] font-semibold">{num(bags)}</span>
              <button
                type="button"
                aria-label="كيس أكتر"
                onClick={() => setBags((n) => Math.min(MONEY.maxBags, n + 1))}
                className="grid h-11 w-11 place-items-center rounded-full border border-[color:var(--color-line)] bg-[color:var(--surface)] text-[color:var(--fg)]"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
          <p className="hint">
            الشيلة الواحدة بتاخد لحد {num(MONEY.bagsPerShila)} أكياس بـ {num(MONEY.customerPerShila)} جنيه.
          </p>
          <div className="divider" />
          <div className="row justify-between">
            <span className="meta">عدد الشيلات</span>
            <span className="h3">{num(shilas)}</span>
          </div>
          <div className="row justify-between">
            <span className="meta">للمندوب</span>
            <span className="meta">{num(collector)} جنيه</span>
          </div>
        </div>

        <div className="card stack">
          <div className="field">
            <label className="label" htmlFor="notes">ملاحظات (اختياري)</label>
            <textarea
              id="notes"
              className="textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: الأكياس جنب الباب، أو الشقة في الدور التالت"
            />
          </div>
        </div>

        <div className="card row justify-between">
          <div className="row">
            <Wallet size={17} className="text-[color:var(--brand)]" />
            <span className="h3">الإجمالي</span>
          </div>
          <div className="text-left">
            <p className="price text-[22px]">{num(total)} جنيه</p>
            <p className="hint">{num(shilas)} شيلة · كاش للمندوب</p>
          </div>
        </div>

        {serverError && <p className="error-text">{serverError}</p>}

        <button type="submit" className="btn btn-primary btn-block" disabled={sending}>
          {sending ? <Loader2 size={17} className="animate-spin" /> : null}
          {sending ? 'بنحجز الطلب...' : 'تأكيد الطلب'}
        </button>
        <Link href="/" className="btn btn-outline btn-block">رجوع</Link>
      </form>
    </main>
  );
}
