-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'SECRETARIAT';

-- CreateTable
CREATE TABLE "PilotGrant" (
    "actorId" UUID NOT NULL,
    "schoolId" UUID NOT NULL,

    CONSTRAINT "PilotGrant_pkey" PRIMARY KEY ("actorId","schoolId")
);

-- CreateTable
CREATE TABLE "PilotReviewLog" (
    "attemptId" UUID NOT NULL,
    "revision" INTEGER NOT NULL,
    "authorId" UUID NOT NULL,
    "version" TEXT NOT NULL,
    "cuts" JSONB NOT NULL,
    "review" JSONB NOT NULL,
    "result" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PilotReviewLog_pkey" PRIMARY KEY ("attemptId","revision")
);

-- CreateTable
CREATE TABLE "PilotFollowUp" (
    "id" UUID NOT NULL,
    "attemptId" UUID NOT NULL,
    "teacherId" UUID NOT NULL,
    "revision" INTEGER NOT NULL,
    "dimension" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "due" DATE NOT NULL,
    "outcome" TEXT,
    "closedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PilotFollowUp_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PilotDecision" (
    "id" UUID NOT NULL,
    "actorId" UUID NOT NULL,
    "topic" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "owner" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "criterion" TEXT NOT NULL,
    "resolution" TEXT NOT NULL,
    "effective" DATE,
    "revisit" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PilotDecision_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PilotFollowUp_attemptId_createdAt_idx" ON "PilotFollowUp"("attemptId", "createdAt");

-- CreateIndex
CREATE INDEX "PilotDecision_actorId_topic_createdAt_idx" ON "PilotDecision"("actorId", "topic", "createdAt");

-- AddForeignKey
ALTER TABLE "PilotGrant" ADD CONSTRAINT "PilotGrant_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotGrant" ADD CONSTRAINT "PilotGrant_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotReviewLog" ADD CONSTRAINT "PilotReviewLog_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "PilotAttempt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotReviewLog" ADD CONSTRAINT "PilotReviewLog_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotFollowUp" ADD CONSTRAINT "PilotFollowUp_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "PilotAttempt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotFollowUp" ADD CONSTRAINT "PilotFollowUp_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotDecision" ADD CONSTRAINT "PilotDecision_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Mantém os vínculos anteriores e permite uma conta de rede sem escola nominal.
ALTER TABLE "User" DROP CONSTRAINT "User_role_identity_check",
 ADD CONSTRAINT "User_role_identity_check" CHECK (
  ("role"::text IN ('ADMIN', 'SECRETARIAT') AND "schoolId" IS NULL AND "email" IS NOT NULL AND "accessCode" IS NULL)
  OR ("role" IN ('COORDINATOR', 'TEACHER') AND "schoolId" IS NOT NULL AND "email" IS NOT NULL AND "accessCode" IS NULL)
  OR ("role" = 'STUDENT' AND "schoolId" IS NOT NULL AND "email" IS NULL AND "accessCode" IS NOT NULL)
);
ALTER TABLE "PilotFollowUp" ADD CONSTRAINT "follow_up_dimension" CHECK ("dimension" IN ('p','e','f')),
 ADD CONSTRAINT "follow_up_outcome" CHECK (("outcome" IS NULL) = ("closedAt" IS NULL));
ALTER TABLE "PilotDecision" ADD CONSTRAINT "decision_dates" CHECK ("effective" IS NULL OR "effective" <= "revisit");
