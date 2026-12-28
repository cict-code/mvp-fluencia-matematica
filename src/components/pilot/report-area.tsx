import { MunicipalBrand } from "../municipal-brand";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { pilotEnabled } from "@/lib/pilot/local";
import { reportOptions } from "@/lib/pilot/report-server";
import { LogoutButton } from "../logout-button";
import { Reports } from "./reports";
import s from "./reports.module.css";

type Props = { role: "TEACHER" | "COORDINATOR" | "SECRETARIAT" };
export function ReportArea({ role }: Props) {
  if (!pilotEnabled()) notFound();
  return (
    <Suspense fallback={<p role="status">Preparando o diagnóstico…</p>}>
      <Authorized role={role} />
    </Suspense>
  );
}
async function Authorized({ role }: Props) {
  const user = await requireRole(role);
  if (user.deletedAt || (role !== "SECRETARIAT" && !user.schoolId)) notFound();
  const options = await reportOptions(user);
  const panel = <Reports options={options} role={role} />;
  return role === "SECRETARIAT" ? (
    <main className={s.network}>
      <header>
        <MunicipalBrand/><strong>Secretaria</strong>
        <LogoutButton className={s.logout} />
      </header>
      {panel}
    </main>
  ) : (
    panel
  );
}
export function ReportLink({ coord = false }: { coord?: boolean }) {
  if (!pilotEnabled()) return null;
  return (
    <Link
      className={s.banner}
      href={coord ? "/coordenacao/fluencia" : "/professor/fluencia"}
    >
      <strong>2AFM · Piloto local</strong>
      <span>
        {coord
          ? "Indicadores protegidos por turma"
          : "Diagnóstico bimestral e acompanhamento"}
      </span>
      <b>Ver relatório →</b>
    </Link>
  );
}
