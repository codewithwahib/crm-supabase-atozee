'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Manrope } from 'next/font/google';
import { FiFileText, FiClipboard, FiLogOut, FiSettings } from 'react-icons/fi';

const manrope = Manrope({ subsets: ['latin'], weight: ['400', '500', '600', '700'] });

function formatDateTime(date: Date) {
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }) + 
         " • " + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
}

export default function HomePage() {
  const router = useRouter();
  const [now, setNow] = useState<Date | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.replace('/');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <main className={`${manrope.className} relative min-h-screen bg-white text-black p-6`}>
      <div className="relative z-20 flex items-center justify-end gap-2.5">
        <Link href="/settings" className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition">
          <FiSettings className="w-4 h-4" /><span>Settings</span>
        </Link>
        <button onClick={handleLogout} disabled={loggingOut} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition disabled:opacity-50">
          {loggingOut ? "Logging out..." : <><FiLogOut className="w-4 h-4" /><span>Logout</span></>}
        </button>
      </div>

      <header className="relative z-10 w-full mt-3 sm:mt-4 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">A to Zee Switchgear Engineering (SMC) Pvt Ltd !</h1>
        <h2 className="mt-6 sm:mt-8 inline-flex items-center justify-center gap-2.5 text-2xl sm:text-3xl font-bold tracking-tight">
          <span>Estimation Portal</span>
          <span className="relative flex h-3 w-3 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
          </span>
        </h2>
      </header>

      <div className="fixed inset-0 z-0 flex items-center justify-center px-6 pointer-events-none">
        <div className="flex flex-wrap items-center justify-center gap-10 pointer-events-auto">
          <Link href="/quotations" className="flex flex-col items-center justify-center gap-3 w-48 h-44 rounded-2xl border border-gray-300 bg-white text-black hover:bg-gray-50 hover:border-black transition">
            <FiFileText className="w-14 h-14" /><span className="text-lg font-semibold">Quotations</span>
          </Link>
          <Link href="/work-orders" className="flex flex-col items-center justify-center gap-3 w-48 h-44 rounded-2xl border border-gray-300 bg-white text-black hover:bg-gray-50 hover:border-black transition">
            <FiClipboard className="w-14 h-14" /><span className="text-lg font-semibold">Work Orders</span>
          </Link>
        </div>
      </div>

      <footer className="fixed bottom-5 inset-x-0 z-10 text-center pointer-events-none">
        <p className="text-sm font-medium text-gray-600 tabular-nums">{now ? formatDateTime(now) : ''}</p>
      </footer>
    </main>
  );
}