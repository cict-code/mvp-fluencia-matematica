import test from "node:test";
import assert from "node:assert/strict";
import { buildCatalog } from "./catalog";
import { analyze, example } from "./analysis";
import { command, sampleSchema } from "./validation";
import { gradeVida, vidaStages } from "../vida-matematica";
import { fairEvents } from "./game";
import { wallets, paysExactly } from "./payment";
import { pilotEnabled } from "./local";

test("18 arquivos íntegros, 61 descritores, 204 ocorrências com retomadas", () => {
  const { sources, placements, descriptors } = buildCatalog();
  assert.equal(sources.length, 18);
  assert.equal(
    sources.reduce((n, s) => n + s.pages, 0),
    227,
  );
  assert.equal(descriptors.length, 61);
  assert.equal(
    descriptors.find((d) => d.code === "D15" && d.sourceId === "F17")
      ?.correspondence,
    null,
  );
  assert.equal(new Set(placements.map((p) => p.id)).size, 204);
  for (const grade of [2, 5]) {
    const items = placements.filter((p) => p.grade === grade);
    assert.deepEqual(
      [1, 2, 3, 4].map((term) => items.filter((i) => i.term === term).length),
      grade === 2 ? [27, 19, 17, 15] : [22, 34, 31, 39],
    );
    assert.equal(new Set(items.map((i) => i.code)).size, grade === 2 ? 37 : 55);
    assert.equal(
      new Set(
        items
          .filter((i) => i.code.startsWith("EF0" + grade))
          .map((i) => i.code),
      ).size,
      grade === 2 ? 23 : 25,
    );
    for (const i of items)
      assert(i.objective && i.topic && i.page > 0 && [1, 2].includes(i.month));
  }
});
test("precisão sem arredondar e confirmação independente", () => {
  for (const [grade, hits, level] of [
    [2, 0, 1],
    [2, 5, 2],
    [5, 9, 3],
    [2, 9, 3],
    [5, 11, 4],
    [2, 10, 4],
  ] as const) {
    const s = example(grade);
    s.answers.fill("Erro", hits).fill("Acerto", 0, hits);
    const p = analyze({ ...s, confirmed: true }).p;
    assert.equal(p.level, level);
    assert.equal(p.attention, hits === 0);
    if (level === 4) assert.equal(analyze(s).p.level, null);
  }
});
test("pista, omissão, cobertura de eixo e correção pendente", () => {
  const s = example(2);
  s.answers[1] = "Pista prévia";
  assert.equal(analyze(s).p.n, 9);
  assert.match(analyze(s).p.pending, /Falta cobrir G/);
  s.answers.fill("Sem resposta");
  assert.equal(analyze(s).p.level, null);
  s.answers.fill("Acerto");
  s.answers[0] = "Sem resposta";
  assert.equal(analyze(s).p.pending, "Revisar omissões");
  s.answers[0] = "A corrigir";
  assert.equal(analyze(s).p.pending, "Aguardando correção");
});
test("rubricas independentes, ausência não vira zero, revisão por sensibilidade", () => {
  const s = example(2);
  const { e, f } = analyze(s);
  assert.deepEqual([e.level, e.d2, e.d3, e.d4, f.level], [3, 4, 3, 1, 2]);
  s.flexibility = [3, 3, 3, null];
  assert.equal(analyze(s).summary, "Fluência demonstrada no recorte");
  s.flexibility = [4, 4, 4, null];
  assert.equal(analyze(s).f.pending, "Revisar omissões");
  s.flexibility = [3, null, null, 4];
  assert.equal(analyze(s).summary, "Perfil parcial");
});
test("novos cortes mudam só o cenário, entradas inválidas são rejeitadas", () => {
  const s = example(2);
  s.cuts.consolidated = 76;
  assert.equal(analyze(s).e.level, 2);
  assert.equal(analyze(example(2)).e.level, 3);
  assert(!sampleSchema.safeParse({ ...s, grade: 5 }).success);
  assert(!sampleSchema.safeParse({ ...s, studentId: "x" }).success);
  s.cuts.advanced = 76;
  assert(!sampleSchema.safeParse(s).success);
  assert(!command.safeParse({ kind: "simulation", sample: s }).success);
});
test("a feira guarda o erro inicial e exclui leitura e conferência", () => {
  const stage = vidaStages[0];
  const answers = stage.beats
    .filter((b) => b.type === "challenge")
    .map((b) => ({ challengeId: b.id, choice: b.correct, elapsedMs: 901 }));
  answers.unshift({
    ...answers[0],
    choice: (answers[0].choice + 1) % 3,
    elapsedMs: 121,
  });
  gradeVida(stage, answers);
  const events = fairEvents(stage, answers);
  assert.deepEqual(
    events.map((e) => e.correct),
    [false, true, true],
  );
  assert.equal(events[0].attempts, 2);
  assert.equal(events[0].elapsedMs, 121);
  assert(events[0].assisted);
  const { placements } = buildCatalog();
  for (const e of events)
    assert.equal(
      placements.filter(
        (p) => p.grade === 5 && p.term === 1 && p.code === e.code,
      ).length,
      1,
    );
});
test("a papelaria tem exatamente um pagamento válido", () =>
  assert.deepEqual(
    wallets.map((_, i) => paysExactly(i)),
    [false, true, false],
  ));
test("a instalação comum mantém o piloto desligado", () =>
  assert.equal(pilotEnabled(), false));
