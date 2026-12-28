import { PrismaClient } from "@prisma/client";
import assert from "node:assert/strict";
import { pilotAdapter } from "../src/lib/pilot/local";
import {
  score,
  type Forms,
  type Entry,
  type Review,
} from "../src/lib/pilot/exam";
import { protectedRates } from "../src/lib/pilot/report";
import type { Grade, Variant } from "../src/lib/pilot/forms";
import { defaults } from "../src/lib/pilot/analysis";
const db = new PrismaClient({ adapter: pilotAdapter() });
async function verify() {
  const exams = await db.pilotExam.findMany({
    include: { attempts: { include: { reviews: true } } },
  });
  assert.equal(exams.length, 16);
  let count = 0;
  for (const exam of exams) {
    const valid = exam.attempts.filter((a) => a.status !== "INVALID");
    assert.equal(new Set(valid.map((a) => a.studentId)).size, 36);
    assert.equal(valid.length, 36);
    assert.equal(valid.filter((a) => a.submittedAt).length, 34);
    const results = valid
      .filter((a) => a.result)
      .map((a) => {
        const [log] = a.reviews;
        assert.equal(log.version, exam.version);
        const result = score(
          exam.grade as Grade,
          (exam.forms as Forms)[a.variant as Variant],
          a.entries as Entry[],
          log.review as Review,
          log.cuts as typeof defaults,
        );
        assert.deepEqual(result, log.result);
        assert.deepEqual(result, a.result);
        count++;
        return result;
      });
    assert.equal(results.length, 33);
    assert(results.some((r) => r.f.level === null));
    assert(protectedRates(results)?.e != null);
  }
  console.log(
    count +
      " revisões reproduzidas nas 16 provas. Cobertura e agregação conferidas.",
  );
}
verify().finally(() => db.$disconnect());
