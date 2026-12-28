import { seedRehearsal } from "./seed-rehearsal";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { pilotAdapter } from "../src/lib/pilot/local";
import { buildCatalog } from "../src/lib/pilot/catalog";

const db = new PrismaClient({ adapter: pilotAdapter() });
async function seed() {
  const { sources, placements, descriptors } = buildCatalog();
  const passwordHash = await hash(process.env.PILOT_PASSWORD!, 12);
  await db.$transaction(async (tx) => {
    await tx.curriculumSource.createMany({
      data: sources,
      skipDuplicates: true,
    });
    const existing = await tx.curriculumSource.findMany();
    if (
      sources.some(
        (s) => !existing.some((r) => r.id === s.id && r.digest === s.digest),
      )
    )
      throw Error("Fonte alterada. Criar nova versão.");
    await tx.curriculumDescriptor.createMany({
      data: descriptors,
      skipDuplicates: true,
    });
    await tx.curriculumPlacement.createMany({
      data: placements,
      skipDuplicates: true,
    });
    const school = await tx.school.upsert({
      where: { inepCode: "00000000" },
      update: {},
      create: {
        name: "Escola Horizonte • Piloto",
        address: "Fictício",
        inepCode: "00000000",
      },
    });
    const schoolId = school.id,
      academicYear = 2026;
    const common = {
      schoolId,
      passwordHash,
      mustChangePassword: false,
      lastName: "Exemplo",
    };
    async function staff(
      email: string,
      firstName: string,
      role: "COORDINATOR" | "TEACHER",
    ) {
      return tx.user.upsert({
        where: { email },
        update: { passwordHash },
        create: { ...common, email, firstName, role },
      });
    }
    const teacher = await staff("professor@piloto.test", "Rita", "TEACHER");
    await staff("coordenacao@piloto.test", "Lia", "COORDINATOR");
    await staff("visitante@piloto.test", "Rui", "TEACHER");
    for (const gradeYear of [2, 5]) {
      const id = "00000000-0000-4000-8000-00000000000" + gradeYear;
      await tx.schoolClass.upsert({
        where: { id },
        update: {},
        create: {
          id,
          schoolId,
          gradeYear,
          academicYear,
          shift: "MORNING",
          name: gradeYear + "º ano A",
        },
      });
      await tx.classTeacher.createMany({
        data: [{ classId: id, teacherId: teacher.id }],
        skipDuplicates: true,
      });
      const accessCode = "ITA2026.000" + gradeYear;
      await tx.user.upsert({
        where: { accessCode },
        update: { passwordHash },
        create: {
          ...common,
          role: "STUDENT",
          classId: id,
          firstName: gradeYear === 2 ? "Bia" : "Caio",
          accessCode,
        },
      });
    }
    await tx.pilotPeriod.createMany({
      data: [1, 2, 3, 4].map((term) => ({
        schoolId,
        academicYear,
        term,
        startsOn: new Date(Date.UTC(academicYear, term * 3 - 2, 1)),
        endsOn: new Date(Date.UTC(academicYear, term * 3, 0)),
      })),
      skipDuplicates: true,
    });
  });
  await seedRehearsal(db, passwordHash);
  console.log(
    "Piloto local • 18 fontes, 61 descritores, 204 ocorrências curriculares.",
  );
}
seed().finally(() => db.$disconnect());
