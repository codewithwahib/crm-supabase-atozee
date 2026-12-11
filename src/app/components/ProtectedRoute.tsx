'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (!res.ok) throw new Error('Unauthorized');
        const data = await res.json();
        if (!data.success) throw new Error('Unauthorized');
        if (!cancelled) setAuthed(true);
      } catch {
        if (!cancelled) {
          router.replace(`/login?from=${encodeURIComponent(pathname)}`);
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    };

    checkAuth();
    return () => {
      cancelled = true;
    };
  }, [router, pathname]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <span className="w-10 h-10 rounded-full border-[3px] border-gray-200 border-t-black animate-spin" />
          <p className="text-sm font-medium text-black">Checking access...</p>
        </div>
      </div>
    );
  }

  if (!authed) return null;

  return <>{children}</>;
}