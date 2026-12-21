import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

export function buildCatalog() {
  const index = readFileSync(
    "docs/planejamento/fluencia-bimestral/09-indice-curricular.md",
    "utf8",
  );
  const rows = index
    .split("\n")
    .filter((s) => s.startsWith("| "))
    .map((s) =>
      s
        .split("|")
        .slice(1, -1)
        .map((v) => v.trim()),
    );
  const files = new Map<string, string>();
  const sources = rows
    .filter(([id]) => /^F\d\d$/.test(id))
    .map(([id, link, count, hash]) => {
      const file = decodeURIComponent(link.split("bncc-docs/")[1].slice(0, -1));
      if (file.includes("/")) throw Error(id);
      const raw = readFileSync("docs/bncc-docs/" + file, "utf8");
      const digest = createHash("sha256").update(raw).digest("hex");
      if (
        digest.slice(0, 12) !== hash.slice(1, -1) ||
        raw.match(/<!-- Página [0-9]+ do PDF/g)?.length !== Number(count)
      )
        throw Error("Revisar a transcrição " + id);
      files.set(id, raw);
      return { id, file, digest, pages: Number(count) };
    });
  const descriptors = rows.filter((r) => /^D\d+$/.test(r[1]) && r.length === 4);
  const focal = rows.filter((r) => /^D\d+$/.test(r[1]) && r.length === 5);
  if (sources.length !== 18 || descriptors.length !== 61 || focal.length !== 28)
    throw Error("Índice incompleto");
  const saeb = files.get("F01")!.match(/2[NAGEM]\d\.\d/g)!;
  // Hipótese de aproximação temática. A ordem da transcrição alterna duas colunas.
  const order = "NAGME";
  saeb.sort(
    (a, b) => order.indexOf(a[1]) - order.indexOf(b[1]) || a.localeCompare(b),
  );
  if (saeb.length !== 33) throw Error("Revisar Saeb");
  function references(grade: number, code: string) {
    const refs: string[] = [];
    for (const [page, d, indicated, question] of descriptors) {
      const second = Number(page) >= 91;
      if (second !== (grade === 2)) continue;
      const review = second && (d === "D15" || d === "D33");
      const target = review
        ? d === "D15"
          ? "EF02MA11"
          : "EF02MA23"
        : indicated;
      if (code !== target) continue;
      const approx = second
        ? " · aproximação Saeb F01 " + saeb[Number(d.slice(1)) - 1]
        : "";
      refs.push(
        "SEAMA " +
          (second ? "F17" : "F18") +
          " p. " +
          page +
          " · " +
          d +
          approx +
          (review ? " · Revisar vínculo, original " + indicated : "") +
          " · " +
          question,
      );
    }
    if (grade === 5)
      for (const [page, d, saebCodes, skills] of focal) {
        if (skills.includes(code))
          refs.push(
            "Mapeamento F11 p. " +
              page +
              " · " +
              d +
              " · Saeb " +
              saebCodes +
              (["D23", "D27"].includes(d) || skills.includes("≈")
                ? " · Revisar equivalência"
                : ""),
          );
      }
    return refs;
  }
  const placements = [2, 5].flatMap((grade) => {
    const sourceId = grade === 2 ? "F04" : "F07";
    let term = 0,
      month = 0,
      page = 0,
      axis = "",
      topic = "";
    return files
      .get(sourceId)!
      .split("\n")
      .flatMap((line, i) => {
        if (line.startsWith("*Página ")) page = Number(line.split(" ")[1]);
        if (line.startsWith("## ")) {
          term = Number(line[3]);
          month = 0;
        }
        if (line.startsWith("### ")) month = Number(line[4]);
        if (line.startsWith("#### ")) {
          axis = line[5] + line.slice(6).toLowerCase();
          topic = "";
        }
        if (line.startsWith("##### ")) topic = line.slice(6);
        const match = line.match(/^\*\*\((EF0\dMA\d\d)\)\*\* (.+)/);
        if (!match) return [];
        const [, code, objective] = match;
        if (!axis || !month || !term || !page) throw Error(code);
        return [
          {
            id: sourceId + "-" + String(i + 1).padStart(4, "0"),
            sourceId,
            grade,
            term,
            month,
            page,
            code,
            axis,
            topic: topic || rows.find((r) => r[0] === code)?.[1] || axis,
            objective,
            references: references(grade, code),
          },
        ];
      });
  });
  if (placements.length !== 204) throw Error("Revisar programas");
  return {
    sources,
    placements,
    descriptors: descriptors.map(([p, code, skill, prompt]) => ({
      sourceId: Number(p) >= 91 ? "F17" : "F18",
      page: Number(p),
      code,
      correspondence: skill === "—" ? null : skill,
      prompt,
    })),
  };
}
