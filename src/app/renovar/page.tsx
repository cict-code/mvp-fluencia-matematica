"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MunicipalBrand } from "@/components/municipal-brand";

export default function RenewPage() {
  return (
    <Suspense fallback={<p role="status">Renovando sessão...</p>}>
      <Renew />
    </Suspense>
  );
}

function Renew() {
  const router = useRouter();
  const params = useSearchParams();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const requested = params.get("returnTo") ?? "/";
    const target =
      requested.startsWith("/") && !requested.startsWith("//")
        ? requested
        : "/";
    fetch("/api/auth/refresh", { method: "POST", credentials: "same-origin" })
      .then((response) => {
        router.replace(response.ok ? target : "/login");
        router.refresh();
      })
      .catch(() => {
        router.replace("/login");
        router.refresh();
      });
  }, [params, router]);
  return (
    <main className="account-page">
      <div>
        <header>
          <MunicipalBrand />
        </header>
        <p role="status">Renovando sessão...</p>
      </div>
    </main>
  );
}
