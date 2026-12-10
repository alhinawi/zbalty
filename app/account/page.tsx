'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { PHONE_RE } from '@/lib/config';
import { type Account, googleSignIn, login, logout, me, signup } from '@/lib/auth';
import { GoogleSignIn } from '@/components/GoogleSignIn';

type Mode = 'signup' | 'login';

export default function AccountPage() {
  const [mode, setMode] = useState<Mode>('signup');
  const [account, setAccount] = useState<Account | null>(null);
  const [checking, setChecking] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    me()
      .then(({ user }) => setAccount(user))
      .catch(() => setAccount(null))
      .finally(() => setChecking(false));
  }, []);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setError('');
    if (mode === 'signup') {
      if (name.trim().length < 3) return setError('اكتب اسمك بالكامل');
      if (phone.trim() && !PHONE_RE.test(phone.trim())) return setError('رقم الموبايل لازم يبقى 11 رقم ويبدأ ب 01');
    }
    if (password.length < 8) return setError('الباسورد لازم 8 حروف أو أرقام على الأقل');
    setBusy(true);
    try {
      const { user } =
        mode === 'signup'
          ? await signup({ name: name.trim(), email: email.trim(), phone: phone.trim() || undefined, password })
          : await login({ email: email.trim(), password });
      setAccount(user);
      setPassword('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حصلت مشكلة، جرب تاني');
    } finally {
      setBusy(false);
    }
  }

  async function withGoogle(credential: string) {
    setError('');
    setBusy(true);
    try {
      const { user } = await googleSignIn(credential);
      setAccount(user);
      setPassword('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'تسجيل جوجل مش نافع، جرب تاني');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      await logout();
      setAccount(null);
      setMode('login');
    } finally {
      setBusy(false);
    }
  }

  if (checking) {
    return (
      <main className="mx-auto max-w-[34rem] px-4 py-10">
        <p className="muted">لحظة…</p>
      </main>
    );
  }

  if (account) {
    return (
      <main className="mx-auto max-w-[34rem] px-4 py-6">
        <h1 className="h2 rise">حسابك</h1>
        <section className="card rise rise-2 mt-4 space-y-3">
          <div className="row justify-between">
            <span className="muted">الاسم</span>
            <span className="font-semibold">{account.name}</span>
          </div>
          <div className="row justify-between">
            <span className="muted">الإيميل</span>
            <span className="font-semibold" dir="ltr">{account.email}</span>
          </div>
          <div className="row justify-between">
            <span className="muted">الموبايل</span>
            <span className="font-semibold" dir="ltr">{account.phone || 'لسه مش متسجل'}</span>
          </div>
        </section>
        <div className="mt-4 grid gap-2">
          <Link href="/request/" className="btn btn-primary">اطلب شيلة</Link>
          <Link href="/requests/" className="btn btn-outline">طلباتي</Link>
          <button type="button" className="btn btn-outline" onClick={signOut} disabled={busy}>
            {busy ? 'لحظة…' : 'خروج'}
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]">
          <Link href="/privacy/" className="footer-link">سياسة الخصوصية</Link>
          <Link href="/terms/" className="footer-link">الشروط</Link>
        </div>
        <p className="muted mt-4 text-[13px]">
          الموبايل بيتحقق منه مع أول كلام من المندوب، مش برسالة دلوقتي.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[34rem] px-4 py-6">
      <h1 className="h2 rise">{mode === 'signup' ? 'افتح حساب' : 'ادخل على حسابك'}</h1>
      <p className="muted mt-2 rise rise-2">
        الحساب بيخلي طلبك يتملى لوحده، وطلبك يفضل معاك لو غيّرت موبايلك.
      </p>

      <div className="card rise rise-3 mt-4">
        <form className="space-y-3" onSubmit={submit}>
          {mode === 'signup' && (
            <label className="field">
              <span className="label">الاسم</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="اسمك اللي هنندهك بيه" autoComplete="name" />
            </label>
          )}
          <label className="field">
            <span className="label">الإيميل</span>
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" dir="ltr" inputMode="email" autoComplete="email" />
          </label>
          {mode === 'signup' && (
            <label className="field">
              <span className="label">الموبايل (اختياري)</span>
              <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" dir="ltr" inputMode="tel" autoComplete="tel" />
            </label>
          )}
          <label className="field">
            <span className="label">الباسورد</span>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8 حروف أو أرقام على الأقل" dir="ltr" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
          </label>
          {error && <p className="alert">{error}</p>}
            <button className="btn btn-primary w-full" type="submit" disabled={busy}>
              {busy ? <Loader2 size={18} className="animate-spin" /> : mode === 'signup' ? 'افتح الحساب' : 'دخول'}
            </button>
        </form>

        <GoogleSignIn mode={mode} onCredential={withGoogle} />
      </div>

      <button
        type="button"
        className="mt-4 w-full text-center text-[14px] font-semibold text-[color:var(--brand)]"
        onClick={() => {
          setError('');
          setMode(mode === 'signup' ? 'login' : 'signup');
        }}
      >
        {mode === 'signup' ? 'عندك حساب؟ ادخل' : 'مش عندك حساب؟ افتح واحد'}
      </button>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]">
        <Link href="/privacy/" className="footer-link">سياسة الخصوصية</Link>
        <Link href="/terms/" className="footer-link">الشروط</Link>
      </div>
    </main>
  );
}
