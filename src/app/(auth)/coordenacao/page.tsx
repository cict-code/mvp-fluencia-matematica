import { ReportLink } from "@/components/pilot/report-area";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CoordinationAnalytics } from "@/components/coordination-analytics";

export const metadata: Metadata = { title: "Visão geral | Coordenação" };

export default function Page() {
  return <Suspense fallback={<p role="status">Carregando indicadores…</p>}><><ReportLink coord /><CoordinationAnalytics view="dashboard"/></></Suspense>;
}
