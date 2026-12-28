import type { PilotStatus } from "@prisma/client";
import type { Grade, Question } from "./forms";
import { score, statusLabels, type Entry, type Review } from "./exam";
import { defaults, levelNames } from "./analysis";

export const dimensions = ["p", "e", "f"] as const;
export const titles = { p: "Precisão", e: "Eficiência", f: "Flexibilidade" };
export const topics = [
  "Currículo",
  "Formas e calendário",
  "Critérios do 2AFM",
  "Inclusão",
  "Proteção de dados",
  "Operação",
] as const;
export const outcomes = [
  "Avanço observado",
  "Manter apoio",
  "Replanejar",
  "Nova observação necessária",
] as const;
export const minimum = 10;
export type Result = ReturnType<typeof score>;
export const day = (d: string) => d.slice(0, 10).split("-").reverse().join("/");
export const level = (value: number | null) =>
  value ? value + " · " + levelNames[value] : "Sem nível";
export const percent = (n: number, d: number) =>
  d ? Math.round((n / d) * 100) + "%" : "—";
export function state(status: PilotStatus, expired: boolean) {
  if (expired && status === "READY") return "Ausente";
  if (expired && ["ACTIVE", "PAUSED"].includes(status)) return "Interrompida";
  return statusLabels[status];
}
export function priority(result: Result | null) {
  if (!result) return "Aguardar revisão";
  const missing = dimensions.find((k) => result[k].pending);
  if (missing) return titles[missing] + " · " + result[missing].pending;
  const first = dimensions.reduce((a, b) =>
    (result[a].level ?? 5) <= (result[b].level ?? 5) ? a : b,
  );
  return result[first].level! < 3
    ? "Apoiar " + titles[first].toLowerCase()
    : "Ampliar desafios";
}
export function comparable(result: Result, other: Result) {
  return (
    dimensions.every(
      (k) =>
        result[k].level === other[k].level &&
        result[k].pending === other[k].pending &&
        result[k].attention === other[k].attention,
    ) && result.summary === other.summary
  );
}
export function simulate(
  grade: Grade,
  items: Question[],
  entries: Entry[],
  review: Review,
  cuts: typeof defaults,
) {
  return score(grade, items, entries, review, cuts);
}
// Não retornar denominadores, totais ou grupos complementares que permitam deduzir células pequenas.
export function protectedRates(results: Result[]) {
  if (results.length < minimum) return null;
  const rate = (levels: (number | null)[]) => {
    const eligible = levels.filter((v) => v !== null);
    const n = eligible.filter((v) => v >= 3).length;
    return n >= minimum && eligible.length - n >= minimum
      ? Math.round((100 * n) / eligible.length)
      : null;
  };
  return {
    p: rate(results.map((r) => r.p.level)),
    e: rate(results.map((r) => r.e.level)),
    f: rate(results.map((r) => r.f.level)),
  };
}
export function tally(
  items: Question[],
  rows: { entries: Entry[]; items: Question[]; result: Result | null }[],
) {
  return [...new Set(items.map((i) => i.code))]
    .map((code) => {
      let n = 0,
        hits = 0,
        excluded = 0;
      for (const row of rows) {
        if (!row.result) continue;
        row.entries.forEach((e, i) => {
          const q = row.items[i];
          if (q.code !== code) return;
          if (e.aid || e.choice === null) {
            excluded++;
            return;
          }
          n++;
          if (q.correct === e.choice) hits++;
        });
      }
      return { code, n, hits, excluded };
    })
    .sort((a, b) => (a.n ? a.hits / a.n : 2) - (b.n ? b.hits / b.n : 2));
}
