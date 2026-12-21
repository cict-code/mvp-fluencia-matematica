import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";
import { makeForm, formVersion } from "./forms";
import { defaults } from "./analysis";
import { directions, score, type Entry, type Review } from "./exam";
import { protectedRates, tally, simulate, comparable, state } from "./report";
import { reportCsv, reportPdf } from "./report-export";
import type { Report } from "./report-server";
const items = makeForm(2, 1, "A");
const entries: Entry[] = items.map((q) => ({
  id: q.id,
  choice: q.correct,
  read: false,
  aid: false,
  ...(q.family
    ? { probe: { first: null, second: null, work: "", otherWork: "" } }
    : {}),
}));
const review: Review = {
  efficiency: [3, 3, 3, 2],
  flexibility: [4, 4, 4, 4],
  next: directions[0],
  confirmed: true,
};
const high = score(2, items, entries, review);
const low = score(
  2,
  items,
  entries.map((e, i) => ({ ...e, choice: (items[i].correct + 1) % 3 })),
  { ...review, efficiency: [1, 1, 1, 1], flexibility: [2, 2, 2, 2] },
);
const group = (n: number, m: number) => [
  ...Array(n).fill(high),
  ...Array(m).fill(low),
];
test("protege numerador, complemento e denominadores parciais", () => {
  assert.equal(protectedRates(group(9, 0)), null);
  for (const results of [group(9, 15), group(15, 9), group(24, 0)])
    assert.deepEqual(protectedRates(results), { p: null, e: null, f: null });
  assert.deepEqual(protectedRates(group(10, 10)), { p: 50, e: 50, f: 50 });
  const limited = group(10, 10);
  limited[0] = { ...high, f: { ...high.f, level: null } };
  assert.deepEqual(protectedRates(limited), { p: 50, e: 50, f: null });
});
test("a simulação altera apenas o cenário em memória", () => {
  const before = structuredClone({ entries, review, high, defaults });
  assert(comparable(high, simulate(2, items, entries, review, defaults)));
  const simulated = simulate(2, items, entries, review, {
    ...defaults,
    consolidated: 76,
  });
  assert.equal(simulated.e.level, 2);
  assert.equal(high.e.level, 3);
  assert(!comparable(high, simulated));
  assert.deepEqual({ entries, review, high, defaults }, before);
});
test("habilidades excluem omissão, pista e prova sem revisão, mantendo leitura", () => {
  const responses = structuredClone(entries);
  responses[0].aid = true;
  responses[1].choice = null;
  responses[2].read = true;
  const data = tally(items, [
    { items, entries: responses, result: high },
    { items, entries, result: null },
  ]);
  assert.equal(
    data.reduce((n, r) => n + r.excluded, 0),
    2,
  );
  assert.equal(
    data.reduce((n, r) => n + r.hits, 0),
    items.length - 2,
  );
  assert.equal(state("READY", true), "Ausente");
  assert.equal(state("PAUSED", true), "Interrompida");
});
test("exportações agregadas mantêm supressão, neutralizam fórmula e não incluem decisões", async () => {
  const report: Report = {
    kind: "aggregate",
    term: 1,
    network: true,
    version: formVersion,
    grade: 2,
    year: 2026,
    rows: [{ name: "=Escola", rates: protectedRates(group(2, 1)) }],
    decisions: [],
  };
  const csv = reportCsv(report);
  assert(csv.includes("'=Escola"));
  assert.equal(csv.match(/Protegido/g)?.length, 3);
  assert(!csv.includes("Estudante"));
  const pdf = await PDFDocument.load(await reportPdf(report));
  assert.equal(pdf.getPageCount(), 1);
});
