export const formVersion = "2026.1 • 2AFM 0.1";
export const version = "2AFM 0.1 • B1";
export const defaults = {
  attention: 25,
  developing: 50,
  consolidated: 75,
  advanced: 90,
};
export const levelNames = [
  "",
  "Inicial",
  "Em desenvolvimento",
  "Consolidado",
  "Avançado",
];
export const strategies = [
  "Contagem",
  "Decomposição",
  "Cálculo mental",
  "Desenho",
  "Material concreto",
  "Algoritmo escrito",
  "Outro caminho",
] as const;
export const marks = [
  "Acerto",
  "Erro",
  "Pista prévia",
  "Sem resposta",
  "A corrigir",
] as const;
export type Sample = {
  grade: 2 | 5;
  answers: (typeof marks)[number][];
  efficiency: (number | null)[];
  flexibility: (number | null)[];
  confirmed: boolean;
  cuts: typeof defaults;
};
export function blueprint(grade: 2 | 5) {
  const axes = grade === 2 ? "NGNMEANMNE" : "NGMNEGMNMNEN";
  const families: Record<string, string> =
    grade === 2
      ? { A1: "Comparação", A3: "Adição", B2: "Subtração", B5: "Dados" }
      : { A1: "Comparação", A3: "Troco", B1: "Tempo", B4: "Partilha" };
  return [...axes].map((axis, i) => {
    const id =
      (i < axes.length / 2 ? "A" : "B") + ((i % (axes.length / 2)) + 1);
    return { id, axis, family: families[id] };
  });
}
export function example(grade: 2 | 5): Sample {
  return {
    grade,
    answers: blueprint(grade).map((_, i) => (i === 3 ? "Erro" : "Acerto")),
    efficiency: [3, 3, 4, 2],
    flexibility: [2, 3, 2, 1],
    confirmed: false,
    cuts: { ...defaults },
  };
}
export function ordered(c: typeof defaults) {
  return (
    0 <= c.attention &&
    c.attention < c.developing &&
    c.developing < c.consolidated &&
    c.consolidated < c.advanced &&
    c.advanced < 100
  );
}
export function analyze(s: Sample, form = blueprint(s.grade)) {
  const c = s.cuts;
  const probes = form.filter((item) => item.family);
  const eligible = form.filter(
    (_, i) => s.answers[i] === "Acerto" || s.answers[i] === "Erro",
  );
  const correct = s.answers.filter((a) => a === "Acerto").length;
  const n = eligible.length,
    total = form.length;
  const classify = (d2: number, d3: number, d4: number, size: number) =>
    d4 * 100 > c.advanced * size
      ? 4
      : d3 * 100 >= c.consolidated * size
        ? 3
        : d2 * 100 >= c.developing * size
          ? 2
          : 1;
  const precision = (hits: number, count: number) =>
    classify(hits, hits, hits, count);
  const missingAxes = [...new Set(form.map((item) => item.axis))].filter(
    (axis) => !eligible.some((item) => item.axis === axis),
  );
  function precisionStatus() {
    if (s.answers.includes("A corrigir")) return "Aguardando correção";
    if (!n) return "Sem resposta independente";
    if (n < 8 || 100 * n < 80 * total) return "Amostra insuficiente";
    if (missingAxes.length) return "Falta cobrir " + missingAxes.join(", ");
    if (new Set(eligible.map((item) => item.id[0])).size < 2)
      return "Falta um bloco";
    if (precision(correct, total) !== precision(correct + total - n, total))
      return "Revisar omissões";
    if (precision(correct, n) === 4 && !s.confirmed)
      return "Confirmar compreensão para o nível 4";
    return "";
  }
  const pending = precisionStatus();
  const p = {
    level: pending ? null : precision(correct, n),
    pending,
    correct,
    n,
    total,
    attention: !pending && 100 * correct <= c.attention * n,
  };
  function rubric(values: (number | null)[]) {
    const observed = probes.filter((_, i) => values[i] !== null);
    const size = observed.length;
    const count = (k: number) =>
      values.filter((v) => v !== null && v >= k).length;
    const d2 = count(2),
      d3 = count(3),
      d4 = count(4);
    const missing = probes.length - size;
    const insufficient =
      size < 3 ||
      new Set(observed.map((o) => o.id[0])).size < 2 ||
      new Set(observed.map((o) => o.family)).size < 2;
    const unstable =
      classify(d2, d3, d4, 4) !==
      classify(d2 + missing, d3 + missing, d4 + missing, 4);
    const pending = !size
      ? "Sem observação"
      : insufficient
        ? "Amostra insuficiente"
        : unstable
          ? "Revisar omissões"
          : "";
    return {
      level: pending ? null : classify(d2, d3, d4, size),
      pending,
      d2,
      d3,
      d4,
      n: size,
      attention: !pending && d2 * 100 <= size * c.attention,
    };
  }
  const e = rubric(s.efficiency),
    f = rubric(s.flexibility);
  const levels = [p.level, e.level, f.level];
  const summary = levels.includes(null)
    ? "Perfil parcial"
    : levels.every((l) => l !== null && l >= 3)
      ? "Fluência demonstrada no recorte"
      : "Em desenvolvimento no recorte";
  return { p, e, f, summary };
}
