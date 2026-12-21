import "server-only";
import type { Prisma, User } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/coordination-server";
import { pilotEnabled } from "./local";
import { analyze, version } from "./analysis";
import { command, sampleSchema } from "./validation";
import { chapters, matchesChapter } from "./chapters";
import { fairEvents } from "./game";
import type { VidaAnswer, VidaStage } from "../vida-matematica";

function deny(): never {
  throw new ApiError(403, "Acesso não autorizado.");
}
export function scope(user: User) {
  if (
    !pilotEnabled() ||
    !user.schoolId ||
    user.deletedAt ||
    user.mustChangePassword ||
    user.status !== "ACTIVE" ||
    !["TEACHER", "COORDINATOR"].includes(user.role)
  )
    deny();
  return {
    schoolId: user.schoolId,
    status: "ACTIVE" as const,
    deletedAt: null,
    gradeYear: { in: [2, 5] },
    teachers:
      user.role === "TEACHER" ? { some: { teacherId: user.id } } : undefined,
  };
}
const date = (d: Date) => d.toISOString().slice(0, 10);
export async function loadPilot(user: User) {
  const where = scope(user);
  const teacher = user.role === "TEACHER";
  const students = {
    schoolId: where.schoolId,
    role: "STUDENT" as const,
    status: "ACTIVE" as const,
    deletedAt: null,
  };
  const classes = await prisma.schoolClass.findMany({
    where,
    orderBy: [{ academicYear: "desc" }, { gradeYear: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      gradeYear: true,
      academicYear: true,
      students: {
        where: teacher ? students : { ...students, id: { in: [] } },
        select: { id: true, firstName: true, lastName: true },
      },
      coverage: {
        select: { placementId: true, state: true, academicYear: true },
      },
      evidence: {
        take: teacher ? 50 : 0,
        orderBy: { createdAt: "desc" },
        where: { student: students },
        select: {
          id: true,
          studentId: true,
          academicYear: true,
          createdAt: true,
          placementId: true,
          initialChoice: true,
          correct: true,
          assisted: true,
          strategy: true,
          efficiency: true,
          flexibility: true,
          origin: true,
          attempts: true,
          elapsedMs: true,
        },
      },
    },
  });
  const [placements, periods, runs] = await Promise.all([
    prisma.curriculumPlacement.findMany({
      where: { grade: { in: classes.map((c) => c.gradeYear) } },
      orderBy: { id: "asc" },
    }),
    prisma.pilotPeriod.findMany({
      where: { schoolId: where.schoolId },
      orderBy: { term: "asc" },
    }),
    prisma.pilotSimulation.findMany({
      where: { schoolId: where.schoolId, authorId: user.id, version },
      select: { id: true, createdAt: true, input: true },
      take: 10,
      orderBy: { createdAt: "desc" },
    }),
  ]);
  return {
    teacher,
    classes: classes.map((c) => ({
      ...c,
      coverage: c.coverage.filter((i) => i.academicYear === c.academicYear),
      evidence: c.evidence
        .filter(
          (i) =>
            i.academicYear === c.academicYear &&
            c.students.some((s) => s.id === i.studentId),
        )
        .map((i) => ({ ...i, createdAt: i.createdAt.toISOString() })),
      periods: periods
        .filter((p) => p.academicYear === c.academicYear)
        .map((p) => ({
          term: p.term,
          start: date(p.startsOn),
          end: date(p.endsOn),
        })),
    })),
    placements: placements.map((p) => ({
      ...p,
      references: p.references as string[],
    })),
    runs: runs.map((r) => ({
      id: r.id,
      createdAt: r.createdAt.toISOString(),
      sample: sampleSchema.parse(r.input),
    })),
  };
}
export type PilotData = Awaited<ReturnType<typeof loadPilot>>;
export async function savePilot(user: User, input: unknown) {
  const where = scope(user);
  const parsed = command.safeParse(input);
  if (!parsed.success) throw new ApiError(400, "Revise os valores informados.");
  const data = parsed.data;
  await prisma.$transaction(
    async (tx) => {
      const group = await tx.schoolClass.findFirst({
        where: { ...where, id: data.classId },
      });
      if (!group) deny();
      const { schoolId, academicYear, gradeYear, id: classId } = group;
      const authorId = user.id;
      let targetId = classId;
      if (data.kind === "simulation") {
        if (data.sample.grade !== gradeYear) deny();
        const created = await tx.pilotSimulation.createMany({
          data: [
            {
              id: data.id,
              authorId,
              schoolId,
              grade: gradeYear,
              version,
              input: data.sample,
              result: analyze(data.sample),
            },
          ],
          skipDuplicates: true,
        });
        if (!created.count) return;
        targetId = data.id;
      } else if (data.kind === "period") {
        if (user.role !== "COORDINATOR") deny();
        const { term, start, end } = data;
        const startsOn = new Date(start),
          endsOn = new Date(end);
        const periods = await tx.pilotPeriod.findMany({
          where: { schoolId, academicYear },
        });
        if (
          start > end ||
          [startsOn, endsOn].some((d) => d.getUTCFullYear() !== academicYear) ||
          periods.some((p) =>
            p.term < term
              ? p.endsOn >= startsOn
              : p.term > term && p.startsOn <= endsOn,
          )
        )
          throw new ApiError(
            400,
            "Confira a ordem dos bimestres e o ano das datas.",
          );
        const key = { schoolId, academicYear, term };
        await tx.pilotPeriod.upsert({
          where: { schoolId_academicYear_term: key },
          create: { ...key, startsOn, endsOn },
          update: { startsOn, endsOn },
        });
      } else {
        if (user.role !== "TEACHER") deny();
        const placementId = data.placementId;
        if (
          !(await tx.curriculumPlacement.findFirst({
            where: { id: placementId, grade: gradeYear },
          }))
        )
          deny();
        const key = { classId, academicYear, placementId };
        if (data.kind === "coverage") {
          const state = data.state;
          if (state)
            await tx.curriculumCoverage.upsert({
              where: { classId_academicYear_placementId: key },
              create: { ...key, state, authorId },
              update: { state, authorId },
            });
          else await tx.curriculumCoverage.deleteMany({ where: key });
        } else {
          const { studentId, answer, strategy, efficiency, flexibility } = data;
          if (
            !(await tx.user.findFirst({
              where: {
                id: studentId,
                classId,
                schoolId,
                role: "STUDENT",
                status: "ACTIVE",
                deletedAt: null,
              },
            }))
          )
            deny();
          if (
            answer === "Sem resposta" &&
            !strategy &&
            !efficiency &&
            !flexibility
          )
            throw new ApiError(400, "Inclua uma observação ou resposta.");
          const created = await tx.pilotEvidence.createMany({
            data: [
              {
                ...key,
                id: data.id,
                authorId,
                studentId,
                origin: "Professor",
                opportunity: "manual:" + data.id,
                correct:
                  answer === "Acerto" ? true : answer === "Erro" ? false : null,
                assisted: answer === "Pista prévia",
                strategy,
                efficiency,
                flexibility,
              },
            ],
            skipDuplicates: true,
          });
          if (!created.count) return;
          targetId = data.id;
        }
      }
      await tx.auditEvent.create({
        data: {
          schoolId,
          actorId: authorId,
          targetId,
          action: "pilot." + data.kind,
        },
      });
    },
    { isolationLevel: "Serializable" },
  );
}
export async function recordMission(
  tx: Prisma.TransactionClient,
  user: User,
  stage: VidaStage,
  answers: VidaAnswer[],
) {
  if (!pilotEnabled() || !user.schoolId || !user.classId) return;
  const group = await tx.schoolClass.findFirst({
    where: {
      id: user.classId,
      schoolId: user.schoolId,
      deletedAt: null,
      status: "ACTIVE",
      students: { some: { id: user.id, status: "ACTIVE", deletedAt: null } },
    },
  });
  if (!group || !(group.gradeYear === 2 || group.gradeYear === 5)) deny();
  const chapter = chapters[group.gradeYear].find((c) => c.id === stage.id);
  if (!chapter && group.gradeYear !== 5) deny();
  if (!chapter && stage.id !== "feira-01") return;
  const events = fairEvents(stage, answers, chapter?.targets);
  const links = await tx.curriculumPlacement.findMany({
    where: {
      grade: group.gradeYear,
      term: chapter?.term ?? 1,
      code: { in: events.map((e) => e.code) },
    },
  });
  await tx.pilotEvidence.createMany({
    data: events.map(({ code, ...event }) => {
      const link = links.filter((p) =>
        chapter ? matchesChapter(chapter, code, p) : p.code === code,
      );
      if (link.length !== 1)
        throw new ApiError(409, "Revisar o vínculo curricular da missão.");
      return {
        ...event,
        classId: group.id,
        academicYear: group.academicYear,
        studentId: user.id,
        authorId: user.id,
        placementId: link[0].id,
        origin: chapter?.title ?? "Vida Matemática",
      };
    }),
    skipDuplicates: true,
  });
}
