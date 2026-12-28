import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { myExams } from "@/lib/pilot/exam-server";
import { Journey } from "./journey";
import type { Grade } from "@/lib/pilot/forms";
export async function StudentArea({
  grade,
  year,
}: {
  grade: Grade;
  year: number;
}) {
  const user = await requireRole("STUDENT");
  const [exams, done, periods] = await Promise.all([
    myExams(user),
    prisma.vidaStageCompletion.findMany({
      where: { studentId: user.id },
      select: { stageId: true },
    }),
    prisma.pilotPeriod.findMany({
      where: { schoolId: user.schoolId!, academicYear: year },
      orderBy: { term: "asc" },
    }),
  ]);
  const now = new Date();
  const today = new Date(
    now.toLocaleDateString("sv-SE", { timeZone: "America/Fortaleza" }),
  );
  const initial =
    exams.find(
      (e) =>
        ["ACTIVE", "PAUSED", "READY"].includes(e.status) &&
        e.deadline > now.toISOString(),
    )?.term ??
    exams.at(-1)?.term ??
    periods.find((p) => p.endsOn >= today)?.term ??
    1;
  return (
    <Journey
      grade={grade}
      exams={exams}
      done={done.map((d) => d.stageId)}
      initial={initial}
      now={now.toISOString()}
    />
  );
}
