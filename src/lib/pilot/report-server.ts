import "server-only";
import type { User, Prisma } from "@prisma/client";
import { z } from "zod";
import { ApiError } from "../coordination-server";
import { prisma } from "../prisma";
import { pilotEnabled } from "./local";
import { scope } from "./server";
import { defaults } from "./analysis";
import { directions, type Entry, type Review, type Forms } from "./exam";
import { formVersion, type Grade, type Variant } from "./forms";
import {
  minimum,
  dimensions,
  outcomes,
  topics,
  state,
  protectedRates,
  tally,
  type Result,
} from "./report";

const term = z.int().min(1).max(4);
const format = z.enum(["view", "pdf", "csv"]);
const id = z.uuid();
const short = z.string().trim().min(2).max(90);
const detail = z.string().trim().min(5).max(360);
export const command = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("class"),
    term,
    classId: id,
    format,
    studentId: id.optional(),
  }),
  z.strictObject({
    kind: z.literal("network"),
    term,
    grade: z.union([z.literal(2), z.literal(5)]),
    year: z.int().min(2000).max(2100),
    format,
  }),
  z.strictObject({
    kind: z.literal("plan"),
    attemptId: id,
    revision: z.int().nonnegative(),
    id,
    dimension: z.enum(dimensions),
    action: z.enum(directions),
    due: z.iso.date(),
  }),
  z.strictObject({
    kind: z.literal("close"),
    attemptId: id,
    id,
    outcome: z.enum(outcomes),
  }),
  z.strictObject({
    kind: z.literal("decision"),
    topic: z.enum(topics),
    id,
    state: z.enum(["Em análise", "Acordo de ensaio", "Rever"]),
    owner: short,
    version: short,
    criterion: detail,
    resolution: detail,
    effective: z.iso.date().nullable(),
    revisit: z.iso.date(),
  }),
]);
type Command = z.infer<typeof command>;
type Query = Extract<Command, { format: string }>;
function deny(): never {
  throw new ApiError(403, "Acesso não autorizado.");
}
const conflict = () => {
  throw new ApiError(409, "O registro mudou. Atualize o painel.");
};
function auth(user: User) {
  if (
    !pilotEnabled() ||
    user.deletedAt ||
    user.status !== "ACTIVE" ||
    user.mustChangePassword
  )
    deny();
}
const student = {
  role: "STUDENT" as const,
  status: "ACTIVE" as const,
  deletedAt: null,
};
const audit = (
  actorId: string,
  schoolId: string,
  targetId: string,
  action: string,
) => ({ actorId, schoolId, targetId, action: "pilot.report." + action });
export async function reportOptions(user: User) {
  auth(user);
  const network = user.role === "SECRETARIAT";
  const groups = await prisma.schoolClass.findMany({
    where: network
      ? {
          school: { grants: { some: { actorId: user.id } } },
          status: "ACTIVE",
          deletedAt: null,
          gradeYear: { in: [2, 5] },
        }
      : scope(user),
    select: { id: true, name: true, academicYear: true, gradeYear: true },
    orderBy: [{ academicYear: "desc" }, { gradeYear: "asc" }, { name: "asc" }],
  });
  return {
    classes: network ? [] : groups,
    years: [...new Set(groups.map((g) => g.academicYear))],
  };
}
export type Options = Awaited<ReturnType<typeof reportOptions>>;
async function aggregate(tx: Prisma.TransactionClient, user: User, q: Query) {
  const network = q.kind === "network";
  if (
    network
      ? user.role !== "SECRETARIAT"
      : user.role !== "COORDINATOR" || q.studentId
  )
    deny();
  const groups = await tx.schoolClass.findMany({
    where: network
      ? {
          school: { grants: { some: { actorId: user.id } } },
          gradeYear: q.grade,
          academicYear: q.year,
          status: "ACTIVE",
          deletedAt: null,
        }
      : { ...scope(user), id: q.classId },
    select: {
      id: true,
      schoolId: true,
      gradeYear: true,
      academicYear: true,
      name: true,
      school: { select: { name: true } },
    },
  });
  if (!groups.length) return deny();
  const exams = await tx.pilotExam.findMany({
    where: { classId: { in: groups.map((g) => g.id) }, term: q.term },
    select: {
      classId: true,
      academicYear: true,
      grade: true,
      version: true,
      attempts: {
        where: { status: { in: ["REVIEWED", "RELEASED"] }, student },
        select: {
          student: { select: { classId: true, schoolId: true } },
          result: true,
        },
      },
    },
  });
  const schools = new Map<string, { title: string; results: Result[] }>();
  for (const group of groups) {
    const name = network ? group.school.name : group.name;
    const data = schools.get(group.schoolId) ?? { title: name, results: [] };
    const exam = exams.find(
      (e) =>
        e.classId === group.id &&
        e.academicYear === group.academicYear &&
        e.grade === group.gradeYear,
    );
    if (
      exam?.version === formVersion &&
      exam.attempts.filter(
        (a) =>
          a.result &&
          a.student.classId === group.id &&
          a.student.schoolId === group.schoolId,
      ).length >= minimum
    )
      for (const a of exam.attempts) {
        if (
          a.result &&
          a.student.classId === group.id &&
          a.student.schoolId === group.schoolId
        )
          data.results.push(a.result as Result);
      }
    schools.set(group.schoolId, data);
  }
  await tx.auditEvent.createMany({
    data: [...schools.keys()].map((s) =>
      audit(
        user.id,
        s,
        network ? s : q.classId,
        q.format + ".aggregate.b" + q.term,
      ),
    ),
  });
  const decisions =
    network && q.format === "view"
      ? await tx.pilotDecision.findMany({
          where: { actorId: user.id },
          orderBy: { createdAt: "desc" },
          take: 60,
        })
      : [];
  return {
    kind: "aggregate" as const,
    network,
    version: formVersion,
    term: q.term,
    year: groups[0].academicYear,
    grade: groups[0].gradeYear,
    rows: [...schools.values()]
      .map((s) => ({ name: s.title, rates: protectedRates(s.results) }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    decisions: decisions.map((d) => ({
      topic: d.topic,
      state: d.state,
      owner: d.owner,
      version: d.version,
      criterion: d.criterion,
      resolution: d.resolution,
      effective: d.effective?.toISOString() ?? null,
      revisit: d.revisit.toISOString(),
      createdAt: d.createdAt.toISOString(),
      id: d.id,
    })),
  };
}
async function classroom(
  tx: Prisma.TransactionClient,
  user: User,
  q: Extract<Query, { kind: "class" }>,
) {
  if (user.role !== "TEACHER") return deny();
  const group = await tx.schoolClass.findFirst({
    where: { ...scope(user), id: q.classId },
    select: {
      id: true,
      academicYear: true,
      gradeYear: true,
      name: true,
      schoolId: true,
      students: {
        where: { ...student, schoolId: user.schoolId, id: q.studentId },
        orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });
  if (!group || (q.studentId && !group.students.length)) return deny();
  const { id: classId, academicYear, schoolId } = group;
  const grade = group.gradeYear as Grade;
  const students = group.students.map((s) => s.id);
  const where = { classId, academicYear, grade };
  const exam = await tx.pilotExam.findFirst({
    where: { ...where, term: q.term },
    include: {
      attempts: {
        where: { studentId: { in: students }, status: { not: "INVALID" } },
        include: {
          reviews: { orderBy: { revision: "desc" } },
          followUps: { orderBy: { createdAt: "desc" } },
        },
      },
    },
  });
  const history = await tx.pilotAttempt.findMany({
    where: {
      studentId: { in: students },
      status: { in: ["REVIEWED", "RELEASED"] },
      exam: where,
    },
    select: {
      studentId: true,
      result: true,
      exam: { select: { term: true, version: true } },
    },
    orderBy: { exam: { term: "asc" } },
  });
  const practice = await tx.pilotEvidence.findMany({
    where: {
      classId,
      academicYear,
      studentId: { in: students },
      placement: { grade, term: q.term },
    },
    select: {
      studentId: true,
      origin: true,
      correct: true,
      assisted: true,
      attempts: true,
      placement: { select: { code: true } },
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
  const sources = await tx.curriculumPlacement.findMany({
    where: { grade, term: q.term },
    select: {
      code: true,
      topic: true,
      sourceId: true,
      page: true,
      month: true,
      coverage: { where: { classId, academicYear }, select: { state: true } },
    },
  });
  const forms = exam?.forms as Forms | undefined;
  const rows = group.students.map((st) => {
    const a = exam?.attempts.find((a) => a.studentId === st.id);
    const reviewed = a?.status === "REVIEWED" || a?.status === "RELEASED";
    const entries = reviewed ? (a.entries as Entry[]) : [];
    const items = reviewed && forms ? forms[a.variant as Variant] : [];
    return {
      studentId: st.id,
      name: st.firstName + " " + st.lastName,
      id: a?.id ?? null,
      revision: a?.revision ?? null,
      status: a
        ? state(a.status, a.deadline.getTime() < Date.now())
        : exam
          ? "Fora da aplicação"
          : "Sem aplicação",
      variant: a?.variant ?? null,
      submitted: !!a?.submittedAt,
      result: reviewed ? (a.result as Result) : null,
      review: reviewed ? (a.review as Review) : null,
      entries,
      items,
      history: history
        .filter((h) => h.studentId === st.id)
        .map((h) => ({
          term: h.exam.term,
          version: h.exam.version,
          result: h.result as Result,
        })),
      revisions: (a?.reviews ?? []).map((v) => ({
        revision: v.revision,
        version: v.version,
        review: v.review as Review,
        cuts: v.cuts as typeof defaults,
        result: v.result as Result,
        when: v.createdAt.toISOString(),
      })),
      followUps: (a?.followUps ?? []).map((f) => ({
        id: f.id,
        dimension: f.dimension,
        action: f.action,
        due: f.due.toISOString(),
        outcome: f.outcome,
        revision: f.revision,
      })),
      practice: practice
        .filter((p) => p.studentId === st.id)
        .map((p) => ({
          code: p.placement.code,
          origin: p.origin,
          correct: p.correct,
          assisted: p.assisted,
          attempts: p.attempts,
          when: p.createdAt.toISOString(),
        })),
    };
  });
  await tx.auditEvent.create({
    data: audit(
      user.id,
      schoolId,
      q.studentId ?? classId,
      q.format + "." + (q.studentId ? "individual" : "class") + ".b" + q.term,
    ),
  });
  return {
    kind: "class" as const,
    version: exam?.version ?? null,
    year: academicYear,
    grade,
    name: group.name,
    term: q.term,
    rows,
    individual: !!q.studentId,
    skills: tally(forms?.A ?? [], rows).map((s) => ({
      ...s,
      sources: sources
        .filter((c) => c.code === s.code)
        .map((c) => ({
          topic: c.topic,
          ref: c.sourceId + " p. " + c.page + " · M" + c.month,
          taught: c.coverage.some((v) => v.state === "TAUGHT"),
        })),
    })),
  };
}

export async function loadReport(user: User, q: Query) {
  auth(user);
  return prisma.$transaction(
    async (tx) => {
      if (q.kind === "network" || user.role === "COORDINATOR")
        return aggregate(tx, user, q);
      return classroom(tx, user, q);
    },
    { isolationLevel: "RepeatableRead" },
  );
}
export type Report = Awaited<ReturnType<typeof loadReport>>;
export type ClassReport = Extract<Report, { kind: "class" }>;
export type StudentReport = ClassReport["rows"][number];

export async function recordAction(user: User, data: Exclude<Command, Query>) {
  auth(user);
  await prisma.$transaction(
    async (tx) => {
      if (data.kind === "decision") {
        if (user.role !== "SECRETARIAT") return deny();
        const grant = await tx.pilotGrant.findFirst({
          where: { actorId: user.id },
        });
        if (!grant) return deny();
        if (data.effective && data.revisit < data.effective)
          throw new ApiError(
            400,
            "A revisão deve ocorrer a partir da vigência.",
          );
        const { kind, id, effective, revisit, ...fields } = data;
        await tx.pilotDecision.create({
          data: {
            ...fields,
            id,
            actorId: user.id,
            effective: effective ? new Date(effective) : null,
            revisit: new Date(revisit),
          },
        });
        await tx.auditEvent.create({
          data: audit(user.id, grant.schoolId, id, kind),
        });
        return;
      }
      if (user.role !== "TEACHER") return deny();
      const a = await tx.pilotAttempt.findFirst({
        where: {
          id: data.attemptId,
          status: { in: ["REVIEWED", "RELEASED"] },
          exam: { class: scope(user) },
          student: { ...student, schoolId: user.schoolId },
        },
        include: {
          exam: { include: { class: true } },
          student: { select: { classId: true } },
        },
      });
      if (
        !a ||
        a.student.classId !== a.exam.classId ||
        a.exam.grade !== a.exam.class.gradeYear ||
        a.exam.academicYear !== a.exam.class.academicYear
      )
        return deny();
      if (data.kind === "plan") {
        if (a.revision !== data.revision) return conflict();
        await tx.pilotFollowUp.create({
          data: {
            id: data.id,
            teacherId: user.id,
            attemptId: a.id,
            revision: a.revision,
            action: data.action,
            dimension: data.dimension,
            due: new Date(data.due),
          },
        });
      } else {
        const updated = await tx.pilotFollowUp.updateMany({
          where: { id: data.id, attemptId: a.id, outcome: null },
          data: { outcome: data.outcome, closedAt: new Date() },
        });
        if (!updated.count) return conflict();
      }
      await tx.auditEvent.create({
        data: audit(user.id, a.exam.class.schoolId, data.id, data.kind),
      });
    },
    { isolationLevel: "Serializable" },
  );
}
