-- CreateEnum
CREATE TYPE "PilotStatus" AS ENUM ('READY', 'ACTIVE', 'PAUSED', 'SUBMITTED', 'REVIEWED', 'RELEASED', 'INVALID');

-- CreateTable
CREATE TABLE "PilotAccess" (
    "studentId" UUID NOT NULL,
    "classId" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "supports" TEXT[],
    "validUntil" DATE NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PilotAccess_pkey" PRIMARY KEY ("classId","studentId")
);

-- CreateTable
CREATE TABLE "PilotExam" (
    "id" UUID NOT NULL,
    "classId" UUID NOT NULL,
    "academicYear" INTEGER NOT NULL,
    "grade" INTEGER NOT NULL,
    "term" INTEGER NOT NULL,
    "version" TEXT NOT NULL,
    "forms" JSONB NOT NULL,
    "authorId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endsAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PilotExam_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PilotAttempt" (
    "id" UUID NOT NULL,
    "examId" UUID NOT NULL,
    "studentId" UUID NOT NULL,
    "variant" TEXT NOT NULL,
    "status" "PilotStatus" NOT NULL DEFAULT 'READY',
    "revision" INTEGER NOT NULL DEFAULT 0,
    "entries" JSONB NOT NULL DEFAULT '[]',
    "review" JSONB,
    "result" JSONB,
    "reason" TEXT,
    "deadline" TIMESTAMP(3) NOT NULL,
    "startedAt" TIMESTAMP(3),
    "submittedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PilotAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PilotExam_classId_academicYear_term_key" ON "PilotExam"("classId", "academicYear", "term");

-- CreateIndex
CREATE INDEX "PilotAttempt_studentId_status_idx" ON "PilotAttempt"("studentId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "PilotAttempt_examId_studentId_variant_key" ON "PilotAttempt"("examId", "studentId", "variant");

-- AddForeignKey
ALTER TABLE "PilotAccess" ADD CONSTRAINT "PilotAccess_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotAccess" ADD CONSTRAINT "PilotAccess_classId_fkey" FOREIGN KEY ("classId") REFERENCES "SchoolClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotExam" ADD CONSTRAINT "PilotExam_classId_fkey" FOREIGN KEY ("classId") REFERENCES "SchoolClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotAttempt" ADD CONSTRAINT "PilotAttempt_examId_fkey" FOREIGN KEY ("examId") REFERENCES "PilotExam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotAttempt" ADD CONSTRAINT "PilotAttempt_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


ALTER TABLE "PilotExam" ADD CONSTRAINT "exam_scope" CHECK ("term" BETWEEN 1 AND 4 AND "grade" IN (2,5));
ALTER TABLE "PilotAttempt" ADD CONSTRAINT "form_variant" CHECK ("variant" IN ('A','R'));
CREATE UNIQUE INDEX "one_valid_attempt" ON "PilotAttempt" ("examId", "studentId") WHERE "status" <> 'INVALID';
