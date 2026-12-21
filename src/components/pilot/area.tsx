import { staffExams } from "@/lib/pilot/exam-server";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { pilotEnabled } from "@/lib/pilot/local";
import { loadPilot } from "@/lib/pilot/server";
import { Matrix } from "./matrix";

type Props = { role: "TEACHER" | "COORDINATOR" };
export function PilotArea({ role }: Props) {
  if (!pilotEnabled()) notFound();
  return (
    <Suspense fallback={<p>Carregando matriz curricular…</p>}>
      <Authorized role={role} />
    </Suspense>
  );
}
async function Authorized({ role }: Props) {
  const user = await requireRole(role);
  if (user.deletedAt || !user.schoolId) notFound();
  const [data, staff] = await Promise.all([loadPilot(user), staffExams(user)]);
  return <Matrix data={data} staff={staff} />;
}
