import { Suspense } from "react";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { pilotEnabled } from "@/lib/pilot/local";
import { studentAssessment } from "@/lib/pilot/exam-server";
import { AssessmentDetail } from "@/components/pilot/assessment-detail";

type Props = {
  params: Promise<{ turma: string; bimestre: string; aluno: string }>;
};
export default function Page({ params }: Props) {
  if (!pilotEnabled()) notFound();
  return (
    <Suspense fallback={<p>Carregando avaliação do aluno…</p>}>
      <StudentPage params={params} />
    </Suspense>
  );
}
async function StudentPage({ params }: Props) {
  const { turma, bimestre, aluno } = await params;
  if (
    !z.uuid().safeParse(turma).success ||
    !z.uuid().safeParse(aluno).success ||
    !/^[1-4]$/.test(bimestre)
  )
    notFound();
  const user = await requireRole("TEACHER");
  const term = Number(bimestre);
  const data = await studentAssessment(user, turma, term, aluno);
  if (!data) notFound();
  return <AssessmentDetail data={data} classId={turma} term={term} />;
}
