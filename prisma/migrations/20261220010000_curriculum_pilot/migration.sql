-- CreateEnum
CREATE TYPE "CoverageState" AS ENUM ('PLANNED', 'TAUGHT');

-- CreateTable
CREATE TABLE "CurriculumSource" (
    "id" TEXT NOT NULL,
    "file" TEXT NOT NULL,
    "digest" TEXT NOT NULL,
    "pages" INTEGER NOT NULL,

    CONSTRAINT "CurriculumSource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CurriculumPlacement" (
    "id" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "grade" INTEGER NOT NULL,
    "term" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "page" INTEGER NOT NULL,
    "code" TEXT NOT NULL,
    "axis" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "objective" TEXT NOT NULL,
    "references" JSONB NOT NULL,

    CONSTRAINT "CurriculumPlacement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CurriculumCoverage" (
    "classId" UUID NOT NULL,
    "academicYear" INTEGER NOT NULL,
    "placementId" TEXT NOT NULL,
    "state" "CoverageState" NOT NULL,
    "authorId" UUID NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CurriculumCoverage_pkey" PRIMARY KEY ("classId","academicYear","placementId")
);

-- CreateTable
CREATE TABLE "PilotPeriod" (
    "schoolId" UUID NOT NULL,
    "academicYear" INTEGER NOT NULL,
    "term" INTEGER NOT NULL,
    "startsOn" DATE NOT NULL,
    "endsOn" DATE NOT NULL,

    CONSTRAINT "PilotPeriod_pkey" PRIMARY KEY ("schoolId","academicYear","term")
);

-- CreateTable
CREATE TABLE "PilotEvidence" (
    "id" UUID NOT NULL,
    "classId" UUID NOT NULL,
    "academicYear" INTEGER NOT NULL,
    "studentId" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "placementId" TEXT NOT NULL,
    "origin" TEXT NOT NULL,
    "opportunity" TEXT NOT NULL,
    "correct" BOOLEAN,
    "assisted" BOOLEAN NOT NULL,
    "initialChoice" INTEGER,
    "attempts" INTEGER,
    "elapsedMs" INTEGER,
    "strategy" TEXT,
    "efficiency" INTEGER,
    "flexibility" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PilotEvidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PilotSimulation" (
    "id" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "schoolId" UUID NOT NULL,
    "grade" INTEGER NOT NULL,
    "version" TEXT NOT NULL,
    "input" JSONB NOT NULL,
    "result" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PilotSimulation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CurriculumPlacement_grade_term_month_idx" ON "CurriculumPlacement"("grade", "term", "month");

-- CreateIndex
CREATE INDEX "CurriculumPlacement_code_idx" ON "CurriculumPlacement"("code");

-- CreateIndex
CREATE INDEX "PilotEvidence_classId_academicYear_studentId_createdAt_idx" ON "PilotEvidence"("classId", "academicYear", "studentId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "PilotEvidence_studentId_opportunity_key" ON "PilotEvidence"("studentId", "opportunity");

-- CreateIndex
CREATE INDEX "PilotSimulation_schoolId_authorId_createdAt_idx" ON "PilotSimulation"("schoolId", "authorId", "createdAt");

-- AddForeignKey
ALTER TABLE "CurriculumPlacement" ADD CONSTRAINT "CurriculumPlacement_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "CurriculumSource"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CurriculumCoverage" ADD CONSTRAINT "CurriculumCoverage_classId_fkey" FOREIGN KEY ("classId") REFERENCES "SchoolClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CurriculumCoverage" ADD CONSTRAINT "CurriculumCoverage_placementId_fkey" FOREIGN KEY ("placementId") REFERENCES "CurriculumPlacement"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CurriculumCoverage" ADD CONSTRAINT "CurriculumCoverage_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotPeriod" ADD CONSTRAINT "PilotPeriod_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotEvidence" ADD CONSTRAINT "PilotEvidence_classId_fkey" FOREIGN KEY ("classId") REFERENCES "SchoolClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotEvidence" ADD CONSTRAINT "PilotEvidence_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotEvidence" ADD CONSTRAINT "PilotEvidence_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotEvidence" ADD CONSTRAINT "PilotEvidence_placementId_fkey" FOREIGN KEY ("placementId") REFERENCES "CurriculumPlacement"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotSimulation" ADD CONSTRAINT "PilotSimulation_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PilotSimulation" ADD CONSTRAINT "PilotSimulation_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "CurriculumPlacement" ADD CONSTRAINT "pilot_scope" CHECK ("grade" IN (2,5) AND "term" BETWEEN 1 AND 4 AND "month" IN (1,2) AND "page" > 0);
ALTER TABLE "PilotPeriod" ADD CONSTRAINT "valid_window" CHECK ("term" BETWEEN 1 AND 4 AND "startsOn" <= "endsOn");
ALTER TABLE "PilotEvidence" ADD CONSTRAINT "valid_rubric" CHECK ("efficiency" BETWEEN 1 AND 4 AND "flexibility" BETWEEN 1 AND 4 AND "attempts" > 0 AND "elapsedMs" >= 0);

CREATE TABLE "CurriculumDescriptor" (
  "sourceId" TEXT NOT NULL REFERENCES "CurriculumSource"("id") ON UPDATE CASCADE ON DELETE RESTRICT,
  "code" TEXT NOT NULL,
  "page" INTEGER NOT NULL,
  "correspondence" TEXT,
  "prompt" TEXT NOT NULL,
  PRIMARY KEY ("sourceId", "code")
);
