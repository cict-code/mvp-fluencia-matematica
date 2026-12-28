import { randomUUID } from "node:crypto";
import type { PrismaClient, Prisma } from "@prisma/client";
import { makeForm, formVersion, type Grade } from "../src/lib/pilot/forms";
import {
  score,
  directions,
  methods,
  type Entry,
  type Review,
} from "../src/lib/pilot/exam";
import { defaults } from "../src/lib/pilot/analysis";
import { chapters, matchesChapter } from "../src/lib/pilot/chapters";
import { pilotEnabled } from "../src/lib/pilot/local";

const names =
  "Ana Bruno Clara Davi Elisa Felipe Gabi Hugo Iara Jonas Karina Luís Malu Nilo Olivia Paulo Rita Sofia Tiago Valéria Yuri Zoe Alice Bento Célia Danilo Eva Flora Gil Heitor Isa Jorge Kelly Lara Mauro Nina".split(
    " ",
  );
const surnames = "Teixeira Souza Silva Nunes Garcia Melo Prado Alves".split(
  " ",
);
const year = 2026;

function synthetic(grade: Grade, term: number, index: number, school: number) {
  const variant = index === 5 ? "R" : "A";
  const items = makeForm(grade, term, variant);
  const segment = (index + term + school * 3 + (grade === 5 ? 2 : 0)) % 8;
  const high = segment >= 4;
  const n = items.length;
  const correct =
    [3, 5, 6, 7, 8, 9, 10, 10][segment] + (grade === 5 ? (high ? 2 : 1) : 0);
  const entries: Entry[] = items.map((q, j) => ({
    id: q.id,
    choice: (j + index * 3) % n < correct ? q.correct : (q.correct + 1) % 3,
    aid: index === 30 && j === 0,
    read: index % 4 === 1,
    ...(q.family
      ? {
          probe: {
            first: methods[(j + index) % 5],
            second: high ? methods[(j + index + 1) % 5] : null,
            work: "",
            otherWork: "",
          },
        }
      : {}),
  }));
  const strong = [3, 3, 4, 2],
    advanced = [4, 4, 4, 4],
    developing = [2, 2, 3, 1],
    initial = [1, 1, 1, 2];
  const review: Review = {
    efficiency:
      segment === 7
        ? advanced
        : segment >= 4
          ? strong
          : segment
            ? developing
            : initial,
    flexibility:
      index === 31
        ? [null, 3, null, 3]
        : segment === 7
          ? advanced
          : segment >= 4
            ? strong
            : segment <= 1
              ? initial
              : developing,
    confirmed: index !== 29,
    next: directions[high ? 3 : segment === 0 ? 0 : 2],
  };
  return {
    variant,
    entries,
    review,
    result: score(grade, items, entries, review),
  };
}

async function populate(
  tx: Prisma.TransactionClient,
  schoolId: string,
  teacherId: string,
  passwordHash: string,
  grade: Grade,
  school: number,
) {
  const classId =
    "00000000-0000-4000-8000-00000000" + (school + 1) + "00" + grade;
  // A turma é uma unidade atômica da carga. Nunca reescrever o ensaio do usuário.
  if (await tx.schoolClass.findUnique({ where: { id: classId } })) {
    await tx.user.updateMany({
      where: { classId, schoolId, role: "STUDENT" },
      data: { passwordHash },
    });
    return;
  }
  await tx.schoolClass.create({
    data: {
      id: classId,
      name: grade + "º ano B",
      schoolId,
      academicYear: year,
      gradeYear: grade,
      shift: "MORNING",
      teachers: { create: { teacherId } },
    },
  });
  const pupils = names.map((firstName, i) => ({
    id: randomUUID(),
    schoolId,
    classId,
    firstName,
    accessCode: "ITA2026." + ((school + 1) * 1000 + grade * 100 + i),
    lastName: surnames[(i + school + grade) % surnames.length],
    passwordHash,
    role: "STUDENT" as const,
    mustChangePassword: false,
  }));
  await tx.user.createMany({ data: pupils });
  const placements = await tx.curriculumPlacement.findMany({
    where: { grade },
  });
  await tx.curriculumCoverage.createMany({
    data: placements.map((p, i) => ({
      classId,
      academicYear: year,
      placementId: p.id,
      state: i % 9 === 0 ? ("PLANNED" as const) : ("TAUGHT" as const),
      authorId: teacherId,
    })),
  });
  for (const term of [1, 2, 3, 4]) {
    const createdAt = new Date(Date.UTC(year, term * 3 - 1, 11, 12));
    const endsAt = new Date(Date.UTC(year, term * 3 - 1, 18, 12));
    const exam = await tx.pilotExam.create({
      data: {
        classId,
        academicYear: year,
        grade,
        term,
        authorId: teacherId,
        version: formVersion,
        forms: { A: makeForm(grade, term, "A"), R: makeForm(grade, term, "R") },
        createdAt,
        endsAt,
      },
    });
    const chapter = chapters[grade][term - 1];
    const reviews: Prisma.PilotReviewLogCreateManyInput[] = [];
    const evidence: Prisma.PilotEvidenceCreateManyInput[] = [];
    const attempts: Prisma.PilotAttemptCreateManyInput[] = [];
    for (const [i, student] of pupils.entries()) {
      const studentId = student.id;
      const { variant, entries, review, result } = synthetic(
        grade,
        term,
        i,
        school,
      );
      const id = randomUUID();
      const submittedAt = new Date(+createdAt + 3600000 + i * 60000);
      const ready = i === 35,
        paused = i === 34,
        waiting = i === 33;
      const done = !ready && !paused;
      const reviewed = done && !waiting;
      const revision = reviewed ? 20 : done ? 18 : paused ? 4 : 0;
      const base = {
        examId: exam.id,
        studentId,
        deadline: endsAt,
        startedAt: ready ? null : createdAt,
      };
      if (variant === "R")
        attempts.push({
          ...base,
          variant: "A",
          status: "INVALID",
          reason: "Interrupção técnica",
          revision: 2,
        });
      attempts.push({
        ...base,
        id,
        variant,
        revision,
        status: ready
          ? "READY"
          : paused
            ? "PAUSED"
            : waiting
              ? "SUBMITTED"
              : i === 32
                ? "REVIEWED"
                : "RELEASED",
        entries: done ? entries : paused ? entries.slice(0, 2) : [],
        submittedAt: done ? submittedAt : null,
        ...(reviewed ? { review, result } : {}),
      });
      if (reviewed)
        reviews.push({
          attemptId: id,
          revision: 20,
          authorId: teacherId,
          cuts: defaults,
          review,
          result,
          version: formVersion,
          createdAt: new Date(+submittedAt + 600000),
        });
      if (!ready)
        for (const [j, task] of chapter.beats
          .filter((b) => b.type === "challenge")
          .entries()) {
          const code = chapter.targets[task.id];
          const placement = placements.find((p) =>
            matchesChapter(chapter, code, p),
          );
          if (!placement) throw Error("Vínculo da demonstração ausente");
          const correct = (j + i + term) % 4 !== 0;
          evidence.push({
            classId,
            academicYear: year,
            studentId,
            authorId: studentId,
            placementId: placement.id,
            origin: chapter.title,
            opportunity: "ensaio:" + task.id,
            initialChoice: correct ? task.correct : (task.correct + 1) % 3,
            correct,
            assisted: !correct,
            attempts: correct ? 1 : 2,
            elapsedMs: 3000 + i * 180,
            createdAt: new Date(+createdAt - 86400000 + j * 60000),
          });
        }
    }
    await tx.pilotAttempt.createMany({ data: attempts });
    await tx.pilotReviewLog.createMany({ data: reviews });
    await tx.pilotEvidence.createMany({ data: evidence });
  }
}

export async function seedRehearsal(db: PrismaClient, passwordHash: string) {
  if (!pilotEnabled()) throw Error("Somente no piloto local");
  const one = await db.school.findUniqueOrThrow({
    where: { inepCode: "00000000" },
  });
  const two = await db.school.upsert({
    where: { inepCode: "00000001" },
    update: {},
    create: {
      inepCode: "00000001",
      name: "Escola Ipê • Piloto",
      address: "Fictício",
    },
  });
  await db.pilotPeriod.createMany({
    data: [1, 2, 3, 4].map((term) => ({
      schoolId: two.id,
      academicYear: year,
      term,
      startsOn: new Date(Date.UTC(year, term * 3 - 2, 1)),
      endsOn: new Date(Date.UTC(year, term * 3, 0)),
    })),
    skipDuplicates: true,
  });
  const network = await db.user.upsert({
    where: { email: "secretaria@piloto.test" },
    update: { passwordHash },
    create: {
      email: "secretaria@piloto.test",
      role: "SECRETARIAT",
      firstName: "Rede",
      lastName: "Exemplo",
      mustChangePassword: false,
      passwordHash,
    },
  });
  await db.pilotGrant.createMany({
    data: [one, two].map((s) => ({ actorId: network.id, schoolId: s.id })),
    skipDuplicates: true,
  });
  const teacher = await db.user.findUniqueOrThrow({
    where: { email: "professor@piloto.test" },
  });
  const second = await db.user.upsert({
    where: { email: "ipe@piloto.test" },
    update: { passwordHash },
    create: {
      schoolId: two.id,
      email: "ipe@piloto.test",
      role: "TEACHER",
      firstName: "Docente",
      lastName: "Ipê",
      passwordHash,
      mustChangePassword: false,
    },
  });
  for (const [i, t] of [teacher, second].entries())
    for (const grade of [2, 5] as const) {
      await db.$transaction(
        (tx) => populate(tx, t.schoolId!, t.id, passwordHash, grade, i),
        { timeout: 30000 },
      );
    }
  console.log(
    "Turmas B • quatro bimestres fictícios. Secretaria • secretaria@piloto.test",
  );
}
