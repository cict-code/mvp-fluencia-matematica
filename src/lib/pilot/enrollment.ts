import "server-only";
import type { User } from "@prisma/client";
import { prisma } from "../prisma";
import { pilotEnabled } from "./local";
export async function enrollment(user: User) {
  if (
    !pilotEnabled() ||
    user.deletedAt ||
    user.role !== "STUDENT" ||
    !user.schoolId ||
    !user.classId
  )
    return null;
  const group = await prisma.schoolClass.findFirst({
    where: {
      id: user.classId,
      schoolId: user.schoolId,
      status: "ACTIVE",
      deletedAt: null,
      students: {
        some: {
          id: user.id,
          schoolId: user.schoolId,
          status: "ACTIVE",
          deletedAt: null,
        },
      },
    },
    select: {
      gradeYear: true,
      accessPlans: {
        where: {
          studentId: user.id,
          validUntil: {
            gte: new Date(
              new Date().toLocaleDateString("sv-SE", {
                timeZone: "America/Fortaleza",
              }),
            ),
          },
        },
        select: { supports: true },
      },
    },
  });
  const grade = group?.gradeYear;
  if (!group || (grade !== 2 && grade !== 5)) return null;
  return {
    grade: grade as 2 | 5,
    supports: group.accessPlans[0]?.supports ?? [],
  };
}
