import { createHmac } from "node:crypto";
import "server-only";
import { defaults } from "./analysis";
import type { User, Prisma, PilotAttempt, PilotExam } from "@prisma/client";
import { prisma } from "../prisma";
import { ApiError } from "../coordination-server";
import { scope } from "./server";
import { pilotEnabled } from "./local";
import { formVersion, makeForm, type Grade, type Variant } from "./forms";
import {
  examCommand,
  move,
  score,
  studentItem,
  type Forms,
  type Entry,
  type Review,
} from "./exam";

const deny = (): never => {
  throw new ApiError(403, "Acesso não autorizado.");
};
function conflict(
  message = "A tentativa mudou. Atualize a página para continuar.",
): never {
  throw new ApiError(409, message);
}
const daysFromNow = (days: number) => new Date(Date.now() + days * 86400000);
type Attempt = PilotAttempt & { exam: PilotExam };
function itemsOf(row: Attempt) {
  return (row.exam.forms as Forms)[row.variant as Variant];
}
const active = {
  role: "STUDENT" as const,
  deletedAt: null,
  status: "ACTIVE" as const,
};
function pupil(user: User) {
  if (
    !pilotEnabled() ||
    user.role !== "STUDENT" ||
    !user.schoolId ||
    !user.classId ||
    user.deletedAt ||
    user.mustChangePassword ||
    user.status !== "ACTIVE"
  )
    return deny();
  return {
    studentId: user.id,
    student: { ...active, schoolId: user.schoolId, classId: user.classId },
    exam: {
      classId: user.classId,
      class: {
        schoolId: user.schoolId,
        deletedAt: null,
        status: "ACTIVE" as const,
      },
    },
  };
}
function pupilView(row: Attempt) {
  const items = itemsOf(row);
  const entries = row.entries as Entry[];
  const released = row.status === "RELEASED";
  const queueKey =
    row.status === "ACTIVE" && process.env.PILOT_QUEUE_KEY
      ? createHmac("sha256", process.env.PILOT_QUEUE_KEY)
          .update(row.id)
          .digest("base64url")
      : null;
  return {
    queueKey,
    id: row.id,
    revision: row.revision,
    term: row.exam.term,
    variant: row.variant,
    status: row.status,
    deadline: row.deadline.toISOString(),
    total: items.length,
    count: entries.length,
    item:
      row.status === "ACTIVE" && row.deadline > new Date()
        ? studentItem(items, entries)
        : null,
    next: released ? (row.review as Review).next : null,
  };
}
export async function myExams(user: User) {
  const rows = await prisma.pilotAttempt.findMany({
    where: { ...pupil(user), status: { not: "INVALID" } },
    include: {
      exam: {
        include: { class: { select: { gradeYear: true, academicYear: true } } },
      },
    },
    orderBy: { exam: { term: "asc" } },
  });
  return rows
    .filter(
      (r) =>
        r.exam.grade === r.exam.class.gradeYear &&
        r.exam.academicYear === r.exam.class.academicYear,
    )
    .map(pupilView);
}
export type PupilExam = ReturnType<typeof pupilView>;
export async function staffExams(user: User) {
  const where = scope(user);
  const teacher = user.role === "TEACHER";
  const groups = await prisma.schoolClass.findMany({
    where,
    select: {
      id: true,
      name: true,
      gradeYear: true,
      academicYear: true,
      students: {
        where: { ...active, schoolId: user.schoolId },
        select: { id: true, firstName: true, lastName: true },
      },
      accessPlans: {
        select: { studentId: true, supports: true, validUntil: true },
      },
      pilotExams: {
        where: teacher ? {} : { id: { in: [] } },
        include: {
          attempts: {
            where: { status: { not: "INVALID" } },
            select: {
              studentId: true,
              submittedAt: true,
              variant: true,
              entries: true,
              status: true,
              deadline: true,
            },
          },
        },
      },
    },
  });
  return groups.map((g) => ({
    id: g.id,
    name: g.name,
    previews: teacher
      ? [1, 2, 3, 4].map((term) => {
          const saved = g.pilotExams.find(
            (e) =>
              e.term === term &&
              e.academicYear === g.academicYear &&
              e.grade === g.gradeYear,
          );
          if (saved) return saved.forms as Forms;
          const grade = g.gradeYear as Grade;
          return {
            A: makeForm(grade, term, "A"),
            R: makeForm(grade, term, "R"),
          };
        })
      : [],
    roster: g.students.map((s) => {
      const plan = g.accessPlans.find((p) => p.studentId === s.id);
      return {
        id: s.id,
        name: s.firstName + " " + s.lastName,
        supports: plan?.supports ?? [],
        validUntil: plan?.validUntil.toISOString().slice(0, 10) ?? "",
      };
    }),
    exams: (g.pilotExams ?? [])
      .filter(
        (e) => e.academicYear === g.academicYear && e.grade === g.gradeYear,
      )
      .map((exam) => ({
        term: exam.term,
        version: exam.version,
        attempts: exam.attempts
          .filter((a) => g.students.some((s) => s.id === a.studentId))
          .map((a) => {
            const items = (exam.forms as Forms)[a.variant as Variant];
            return {
              studentId: a.studentId,
              variant: a.variant,
              status: a.status,
              expired: !a.submittedAt && a.deadline <= new Date(),
              correct: a.submittedAt
                ? correctCount(items, a.entries as Entry[])
                : null,
              total: items.length,
            };
          }),
      })),
  }));
}
export type StaffGroup = Awaited<ReturnType<typeof staffExams>>[number];
function correctCount(items: Forms["A"], entries: Entry[]) {
  const choices = new Map(entries.map((entry) => [entry.id, entry.choice]));
  return items.filter((item) => choices.get(item.id) === item.correct).length;
}

export async function studentAssessment(
  user: User,
  classId: string,
  term: number,
  studentId: string,
) {
  if (user.role !== "TEACHER") return deny();
  const group = await prisma.schoolClass.findFirst({
    where: { ...scope(user), id: classId },
    select: {
      id: true,
      name: true,
      academicYear: true,
      gradeYear: true,
      students: {
        where: { ...active, id: studentId, schoolId: user.schoolId },
        select: { firstName: true, lastName: true },
      },
      accessPlans: {
        where: { studentId },
        select: { supports: true, validUntil: true },
      },
      pilotExams: {
        where: { term },
        include: {
          attempts: { where: { studentId, status: { not: "INVALID" } } },
        },
      },
    },
  });
  if (!group || !group.students[0]) return null;
  const exam = group.pilotExams.find(
    (e) => e.academicYear === group.academicYear && e.grade === group.gradeYear,
  );
  const a = exam?.attempts[0];
  const plan = group.accessPlans[0];
  const items = a && exam ? itemsOf({ ...a, exam }) : [];
  const entries = a?.submittedAt ? (a.entries as Entry[]) : [];
  return {
    className: group.name,
    student: {
      id: studentId,
      name: [group.students[0].firstName, group.students[0].lastName].join(" "),
      supports: plan?.supports ?? [],
      validUntil: plan?.validUntil.toISOString().slice(0, 10) ?? "",
    },
    published: !!exam,
    attempt: a
      ? {
          id: a.id,
          revision: a.revision,
          variant: a.variant,
          status: a.status,
          deadline: a.deadline.toISOString(),
          expired: !a.submittedAt && a.deadline <= new Date(),
          count: (a.entries as Entry[]).length,
          total: items.length,
          correct: a.submittedAt ? correctCount(items, entries) : null,
          entries,
          items: a.submittedAt ? items : [],
          review: a.review as Review | null,
          result: a.result as ReturnType<typeof score> | null,
        }
      : null,
  };
}
export type StudentAssessment = NonNullable<
  Awaited<ReturnType<typeof studentAssessment>>
>;
export async function applyExam(user: User, raw: unknown) {
  if (
    !pilotEnabled() ||
    user.deletedAt ||
    user.mustChangePassword ||
    !user.schoolId ||
    user.status !== "ACTIVE"
  )
    deny();
  const parsed = examCommand.safeParse(raw);
  if (!parsed.success)
    throw new ApiError(
      400,
      "Revise os campos e use somente números e símbolos nos cálculos.",
    );
  const cmd = parsed.data;
  const schoolId = user.schoolId!,
    actorId = user.id;
  return prisma.$transaction(
    async (tx) => {
      const audit = (targetId: string) =>
        tx.auditEvent.create({
          data: { schoolId, actorId, targetId, action: "exam." + cmd.kind },
        });
      if (cmd.kind === "publish" || cmd.kind === "access") {
        const group = await tx.schoolClass.findFirst({
          where: { ...scope(user), id: cmd.classId },
          include: {
            students: { where: { ...active, schoolId }, select: { id: true } },
          },
        });
        if (!group) return deny();
        const { academicYear, id: classId } = group;
        if (cmd.kind === "access") {
          if (
            user.role !== "COORDINATOR" ||
            !group.students.some((s) => s.id === cmd.studentId)
          )
            return deny();
          const key = { studentId: cmd.studentId, classId };
          const fields = {
            authorId: actorId,
            validUntil: new Date(cmd.validUntil),
            supports: [...new Set(cmd.supports)],
          };
          if (fields.validUntil.getUTCFullYear() !== academicYear)
            conflict("Use uma data deste ano letivo.");
          await tx.pilotAccess.upsert({
            where: { classId_studentId: key },
            create: { ...key, ...fields },
            update: fields,
          });
          await audit(cmd.studentId);
          return { saved: true };
        }
        if (user.role !== "TEACHER") return deny();
        const grade = group.gradeYear as Grade,
          term = cmd.term;
        const period = await tx.pilotPeriod.findUnique({
          where: {
            schoolId_academicYear_term: { schoolId, academicYear, term },
          },
        });
        if (!period || !group.students.length)
          conflict("Defina o calendário e a turma antes de publicar.");
        const forms = {
          A: makeForm(grade, term, "A"),
          R: makeForm(grade, term, "R"),
        };
        const placements = await tx.curriculumPlacement.findMany({
          where: { grade, term },
          select: { code: true },
        });
        if (forms.A.some((q) => !placements.some((p) => p.code === q.code)))
          conflict("Confira a cobertura curricular.");
        const endsAt = daysFromNow(cmd.days);
        const exam = await tx.pilotExam.create({
          data: {
            classId,
            academicYear,
            grade,
            term,
            forms,
            authorId: actorId,
            version: formVersion,
            endsAt,
            attempts: {
              create: group.students.map((s) => ({
                studentId: s.id,
                variant: "A",
                deadline: endsAt,
              })),
            },
          },
        });
        await audit(exam.id);
        return { saved: true };
      }
      const student = user.role === "STUDENT";
      if (!student && user.role !== "TEACHER") return deny();
      const row = await tx.pilotAttempt.findFirst({
        where: {
          id: cmd.id,
          ...(student ? pupil(user) : { exam: { class: scope(user) } }),
        },
        include: {
          exam: {
            include: {
              class: { select: { academicYear: true, gradeYear: true } },
            },
          },
          student: {
            select: {
              schoolId: true,
              classId: true,
              role: true,
              status: true,
              deletedAt: true,
            },
          },
        },
      });
      if (!row) return deny();
      const { exam } = row;
      if (
        exam.grade !== exam.class.gradeYear ||
        exam.academicYear !== exam.class.academicYear ||
        row.student.schoolId !== schoolId ||
        row.student.classId !== exam.classId ||
        row.student.deletedAt ||
        row.student.role !== "STUDENT" ||
        row.student.status !== "ACTIVE"
      )
        return deny();
      if (row.status === "INVALID" || exam.version !== formVersion) conflict();
      if (student && cmd.kind === "submit" && row.submittedAt)
        return { attempt: pupilView(row) };
      if (row.revision !== cmd.revision) conflict();
      const items = itemsOf(row),
        entries = row.entries as Entry[];
      const change = async (fields: Prisma.PilotAttemptUpdateInput) => {
        const updated = await tx.pilotAttempt.update({
          where: { id: row.id, revision: row.revision },
          data: { ...fields, revision: { increment: 1 } },
        });
        await audit(row.id);
        return updated;
      };
      if (
        cmd.kind === "replace" ||
        cmd.kind === "review" ||
        cmd.kind === "release"
      ) {
        if (student) return deny();
        if (cmd.kind === "replace") {
          if (
            row.variant !== "A" ||
            (await tx.pilotAttempt.count({
              where: { examId: exam.id, status: "RELEASED" },
            })) ||
            (cmd.reason === "Ausência" &&
              (row.startedAt || row.deadline > new Date()))
          )
            conflict("Reposição indisponível para esta tentativa.");
          await change({ status: "INVALID", reason: cmd.reason });
          await tx.pilotAttempt.create({
            data: {
              examId: exam.id,
              studentId: row.studentId,
              variant: "R",
              deadline: daysFromNow(cmd.days),
            },
          });
        } else if (cmd.kind === "review") {
          if (!["SUBMITTED", "REVIEWED"].includes(row.status)) conflict();
          const result = score(exam.grade as Grade, items, entries, cmd.review);
          // Preservar também uma revisão anterior à migração de histórico.
          if (
            row.review &&
            row.result &&
            !(await tx.pilotReviewLog.count({ where: { attemptId: row.id } }))
          ) {
            const last = await tx.auditEvent.findFirst({
              where: { targetId: row.id, action: "exam.review" },
              orderBy: { createdAt: "desc" },
            });
            if (last)
              await tx.pilotReviewLog.create({
                data: {
                  attemptId: row.id,
                  revision: row.revision,
                  authorId: last.actorId,
                  version: exam.version,
                  cuts: defaults,
                  review: row.review,
                  result: row.result,
                  createdAt: last.createdAt,
                },
              });
          }
          const updated = await change({
            review: cmd.review,
            result,
            status: "REVIEWED",
          });
          await tx.pilotReviewLog.create({
            data: {
              attemptId: row.id,
              revision: updated.revision,
              authorId: actorId,
              version: exam.version,
              cuts: defaults,
              review: cmd.review,
              result,
            },
          });
        } else {
          if (row.status !== "REVIEWED") conflict();
          const pending = await tx.pilotAttempt.count({
            where: {
              examId: exam.id,
              status: { in: ["READY", "PAUSED", "ACTIVE"] },
              deadline: { gt: new Date() },
            },
          });
          if (pending) conflict("Ainda há participantes com prazo aberto.");
          await change({ status: "RELEASED" });
        }
        return { saved: true };
      }
      if (!student) return deny();
      if (row.deadline <= new Date())
        conflict("Prazo encerrado. Fale com o professor.");
      const next = move(row.status, items, entries, cmd);
      if (!next) conflict();
      const updated = await change({
        ...next,
        startedAt: row.startedAt ?? new Date(),
        submittedAt: cmd.kind === "submit" ? new Date() : null,
      });
      return { attempt: pupilView({ ...updated, exam }) };
    },
    { isolationLevel: "Serializable" },
  );
}
