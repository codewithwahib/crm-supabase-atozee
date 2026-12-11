// lib/use-session.ts
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function useSessionGuard() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/auth/session", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (!data?.user) {
          const next = encodeURIComponent(window.location.pathname);
          router.replace(`/login?next=${next}`);
          return;
        }
        setChecking(false);
      })
      .catch(() => {
        if (!cancelled) {
          const next = encodeURIComponent(window.location.pathname);
          router.replace(`/login?next=${next}`);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  return checking;
}