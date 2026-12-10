import Link from 'next/link';

export default function OfflinePage() {
  return (
    <main className="page stack pt-10">
      <div className="card stack text-center">
        <h1 className="h1">مفيش نت دلوقتي</h1>
        <p className="meta">
          الصفحات اللي فتحتها قبل كده موجودة، لكن الحجز الجديد محتاج نت. جرّب تاني أول ما الشبكة ترجع.
        </p>
        <Link href="/" className="btn btn-primary btn-block">الرئيسية</Link>
      </div>
    </main>
  );
}
