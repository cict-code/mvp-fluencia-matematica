import "server-only";
import type { User } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/coordination-server";
import { methods, paysExactly, wallets } from "./payment";
import { pilotEnabled } from "./local";

const opportunity = "papelaria:v1";
const input = z.strictObject({
  choice: z.int().min(0).lt(wallets.length),
  strategy: z.enum(methods).nullable(),
});
export async function savedPayment(studentId: string) {
  if (!pilotEnabled()) return null;
  const row = await prisma.pilotEvidence.findUnique({
    where: { studentId_opportunity: { studentId, opportunity } },
    select: { correct: true },
  });
  return row?.correct ?? null;
}
export async function recordPayment(user: User, raw: unknown) {
  if (
    !pilotEnabled() ||
    user.role !== "STUDENT" ||
    user.deletedAt ||
    user.mustChangePassword ||
    !user.classId ||
    !user.schoolId
  )
    throw new ApiError(403, "Acesso não autorizado.");
  const parsed = input.safeParse(raw);
  if (!parsed.success) throw new ApiError(400, "Confira a escolha.");
  const { choice, strategy } = parsed.data;
  const studentId = user.id,
    classId = user.classId,
    schoolId = user.schoolId;
  return prisma.$transaction(async (tx) => {
    const group = await tx.schoolClass.findFirst({
      where: {
        id: classId,
        schoolId,
        status: "ACTIVE",
        deletedAt: null,
        gradeYear: 2,
        students: {
          some: { id: studentId, schoolId, status: "ACTIVE", deletedAt: null },
        },
      },
    });
    if (!group) throw new ApiError(403, "Turma indisponível.");
    const item = await tx.curriculumPlacement.findFirstOrThrow({
      where: { grade: 2, term: 1, month: 1, code: "EF01MA19" },
    });
    const inserted = await tx.pilotEvidence.createMany({
      data: [
        {
          studentId,
          classId,
          authorId: studentId,
          academicYear: group.academicYear,
          placementId: item.id,
          origin: "Na papelaria",
          opportunity,
          initialChoice: choice,
          correct: paysExactly(choice),
          attempts: 1,
          assisted: false,
          strategy,
        },
      ],
      skipDuplicates: true,
    });
    if (inserted.count)
      await tx.auditEvent.create({
        data: {
          schoolId,
          actorId: studentId,
          targetId: classId,
          action: "pilot.payment",
        },
      });
    return tx.pilotEvidence.findUniqueOrThrow({
      where: { studentId_opportunity: { studentId, opportunity } },
      select: { correct: true },
    });
  });
}
