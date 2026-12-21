import { test } from "node:test";
import assert from "node:assert/strict";
import { buildCatalog } from "./catalog";
import { makeForm } from "./forms";
import { chapters, matchesChapter } from "./chapters";
import { fairEvents } from "./game";
import { gradeVida } from "../vida-matematica";
import {
  move,
  score,
  studentItem,
  examCommand,
  directions,
  type Entry,
} from "./exam";

const catalog = buildCatalog().placements;
const quotas = {
  2: ["41122", "31231", "32122", "41122"],
  5: ["50232", "41232", "42132", "32223"],
};
const target = { id: "00000000-0000-4000-8000-000000000002", revision: 1 };
const probe = { first: null, second: null, work: "", otherWork: "" };
for (const grade of [2, 5] as const) {
  for (const term of [1, 2, 3, 4]) {
    test(`${grade}º B${term} • cadernos A e R, eixos, sondagens e currículo`, () => {
      const main = makeForm(grade, term, "A");
      for (const v of ["A", "R"] as const) {
        const items = makeForm(grade, term, v);
        assert.equal(items.length, grade === 2 ? 10 : 12);
        assert.equal(
          [..."NAGME"]
            .map((axis) => items.filter((i) => i.axis === axis).length)
            .join(""),
          quotas[grade][term - 1],
        );
        assert.equal(new Set(items.map((q) => q.id)).size, items.length);
        for (const block of ["A", "B"])
          assert.equal(
            items.filter((q) => q.family && q.id.startsWith(block)).length,
            2,
          );
        assert.deepEqual(
          items.map((i) => i.code),
          main.map((i) => i.code),
        );
        if (v === "R") assert.notDeepEqual(items, main);
        const months = new Set<number>();
        for (const item of items) {
          const candidates = catalog.filter(
            (p) => p.grade === grade && p.term === term && p.code === item.code,
          );
          assert(candidates.length, item.code);
          candidates.forEach((p) => months.add(p.month));
          assert.equal(new Set(item.options).size, 3, item.id);
          assert(item.options[item.correct]);
        }
        assert.equal(months.size, 2);
        const records: Entry[] = items.map((q) => ({
          id: q.id,
          choice: q.correct,
          read: true,
          aid: false,
          ...(q.family ? { probe } : {}),
        }));
        const review = {
          efficiency: [3, 3, 4, 3],
          flexibility: [2, 3, 2, 2],
          confirmed: true,
          next: directions[0],
        };
        const out = score(grade, items, records, review);
        assert.deepEqual([out.p.level, out.e.level, out.f.level], [4, 3, 2]);
        records[0].aid = true;
        assert.equal(
          score(grade, items, records, review).p.n,
          items.length - 1,
        );
      }
    });
    test(`${grade}º B${term} • capítulo, primeira tentativa e vínculo por ocorrência`, () => {
      const stage = chapters[grade][term - 1];
      const tasks = stage.beats.filter((b) => b.type === "challenge");
      const answers = tasks.map((q) => ({
        choice: q.correct,
        challengeId: q.id,
        elapsedMs: 50,
      }));
      answers.unshift({ ...answers[0], choice: (answers[0].choice + 1) % 3 });
      gradeVida(stage, answers);
      const events = fairEvents(stage, answers, stage.targets);
      assert.equal(events.length, tasks.length);
      assert.equal(events[0].correct, false);
      assert.equal(events[0].attempts, 2);
      assert.equal(
        new Set(events.map((e) => e.opportunity)).size,
        tasks.length,
      );
      for (const event of events)
        assert.equal(
          catalog.filter((p) => matchesChapter(stage, event.code, p)).length,
          1,
          event.code,
        );
    });
  }
}
test("o servidor trava a primeira resposta antes da sondagem e não revela gabarito", () => {
  const items = makeForm(2, 1, "A");
  const answer = {
    kind: "answer" as const,
    ...target,
    item: "A1",
    choice: 0,
    read: false,
    aid: false,
  };
  const initial = move("ACTIVE", items, [], answer)!;
  const display = studentItem(items, initial.entries)!;
  assert(display.probing);
  assert(!("correct" in display));
  assert.equal(move("ACTIVE", items, initial.entries, answer), null);
  assert.equal(move("PAUSED", items, [], answer), null);
  assert.equal(
    move("ACTIVE", items, initial.entries, { kind: "submit", ...target }),
    null,
  );
  const step = move("ACTIVE", items, initial.entries, {
    ...target,
    kind: "probe",
    item: "A1",
    probe,
  })!;
  assert.equal(studentItem(items, step.entries)?.id, "A2");
  assert.equal(step.entries[0].choice, 0);
  assert(!examCommand.safeParse({ ...answer, correct: true }).success);
  assert(!examCommand.safeParse({ ...answer, choice: 4 }).success);
});
test("sem texto identificável na demonstração e sem nota enviada pelo aluno", () => {
  const data = {
    ...target,
    kind: "probe",
    item: "B1",
    probe: { ...probe, work: "8+2=10" },
  };
  assert(examCommand.safeParse(data).success);
  assert(
    !examCommand.safeParse({
      ...data,
      probe: { ...probe, work: "nome e endereço" },
    }).success,
  );
  assert(
    !examCommand.safeParse({ ...data, probe: { ...probe, efficiency: 4 } })
      .success,
  );
});
