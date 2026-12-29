import assert from "node:assert/strict";
import test from "node:test";
import {
  assessmentStatus,
  checkQuestions,
  checkSchedule,
  scheduleTime,
  scoreAnswer,
} from "./assessment";
import { assessmentsDemo, fakeSchoolResults } from "./assessment-samples";

test("o acervo cobre a diagnóstica e os quatro bimestres", () => {
  assert.deepEqual(
    assessmentsDemo.map(({ cycle }) => cycle),
    ["diagnostica", "b1", "b2", "b3", "b4"],
  );
  for (const exam of assessmentsDemo) {
    assert.deepEqual(checkSchedule(exam), []);
    assert.deepEqual(checkQuestions(exam.questions), []);
  }
});

test("a sessão abre e encerra nos horários de Brasília", () => {
  const exam = assessmentsDemo[0];
  const starts = scheduleTime(exam.opensAt);
  const ends = scheduleTime(exam.closesAt);
  assert.equal(scheduleTime("2026-02-09T08:00"), Date.UTC(2026, 1, 9, 11));
  assert.ok(Number.isNaN(scheduleTime("2026-02-30T08:00")));
  assert.equal(assessmentStatus(exam, starts - 1), "scheduled");
  assert.equal(assessmentStatus(exam, starts), "open");
  assert.equal(assessmentStatus(exam, ends), "closed");
  assert.equal(assessmentStatus({ ...exam, publishedAt: null }, ends), "draft");
  assert.ok(
    checkSchedule({ ...exam, closesAt: exam.opensAt }).some(({ message }) =>
      message.includes("posterior"),
    ),
  );
  assert.ok(
    checkSchedule({ ...exam, duration: 10000 }).some(({ message }) =>
      message.includes("janela"),
    ),
  );
});

test("a publicação exige quatro sondagens completas e aceita mais alternativas", () => {
  const exam = assessmentsDemo[0];
  const [first, ...other] = exam.questions;
  assert.match(checkQuestions(other)[0].message, /Faltam 1/);
  const probes = first.probes!;
  const incomplete = {
    ...first,
    probes: { ...probes, flexibility: { ...probes.flexibility, prompt: "" } },
  };
  assert.match(
    checkQuestions([incomplete, ...other])[0].message,
    /flexibilidade/,
  );
  const expanded = {
    ...first,
    options: [
      ...first.options,
      { id: "4", text: "99" },
      { id: "5", text: "98" },
    ],
  };
  assert.deepEqual(checkQuestions([expanded, ...other]), []);
  const duplicates = {
    ...first,
    options: [
      ...first.options,
      { id: "duplicate", text: first.options[0].text },
    ],
  };
  assert.match(
    checkQuestions([duplicates, ...other])[0].message,
    /alternativas diferentes/,
  );
});

test("níveis seguem as alternativas confirmadas, separadamente do gabarito", () => {
  const first = assessmentsDemo[0].questions[0];
  assert.deepEqual(
    scoreAnswer(first, {
      main: first.correctId,
      efficiency: "3",
      flexibility: "4",
    }),
    {
      correct: true,
      efficiency: 3,
      flexibility: 4,
    },
  );
  assert.deepEqual(scoreAnswer(first, { main: "0", efficiency: "4" }), {
    correct: false,
    efficiency: 4,
    flexibility: undefined,
  });
  assert.equal(scoreAnswer(first, {}).correct, null);
});

test("o relatório usa apenas escolas selecionadas e denominadores válidos", () => {
  const exam = assessmentsDemo[0];
  const rows = fakeSchoolResults({
    ...exam,
    schoolIds: exam.schoolIds.slice(0, 3),
  });
  assert.deepEqual(
    rows.map(({ schoolId }) => schoolId),
    exam.schoolIds.slice(0, 3),
  );
  assert.deepEqual(fakeSchoolResults(exam), exam.results);
  for (const row of rows) {
    assert.ok(row.delivered <= row.eligible);
    assert.ok(row.correct <= row.delivered * exam.questions.length);
  }
});
