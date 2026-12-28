import { PDFDocument, StandardFonts, rgb, type PDFPage } from "pdf-lib";
import { csvCell } from "../dashboard-export";
import { day, dimensions, level, priority, titles } from "./report";
import type { Report, StudentReport } from "./report-server";

const rate = (v?: number | null) => (v == null ? "Protegido" : v + "%");
function studentLine(r: StudentReport) {
  const result = r.result;
  return [
    r.name,
    r.status,
    result ? String(result.p.correct) : "—",
    result ? String(result.p.n) : "—",
    result ? String(result.e.n) : "—",
    result ? String(result.f.n) : "—",
    ...dimensions.map((k) => (result ? level(result[k].level) : "—")),
    result?.summary ?? "Sem revisão",
    result ? priority(result) : "—",
    r.review?.next ?? "—",
    String(r.followUps.filter((f) => !f.outcome).length),
  ];
}
function table(report: Report) {
  if (report.kind === "aggregate")
    return {
      title: report.network
        ? "Rede · " + report.grade + "º ano"
        : "Coordenação",
      heading: ["Grupo", "Precisão (%)", "Eficiência (%)", "Flexibilidade (%)"],
      rows: report.rows.map((row) => [
        row.name,
        ...dimensions.map((k) => rate(row.rates?.[k])),
      ]),
    };
  return {
    title:
      report.name + (report.individual ? " · Ficha individual" : " · Turma"),
    heading: [
      "Estudante",
      "Situação",
      "Acertos",
      "Respostas elegíveis",
      "Observações de eficiência",
      "Observações de flexibilidade",
      "Precisão",
      "Eficiência",
      "Flexibilidade",
      "Síntese",
      "Prioridade",
      "Próximo passo",
      "Ações abertas",
    ],
    rows: report.rows.map(studentLine),
  };
}
export function reportCsv(report: Report) {
  const { heading, rows } = table(report);
  const meta = ["Origem", "Ano letivo", "Bimestre", "Versão", "Escopo"];
  const data = [
    meta.concat(heading),
    ...rows.map((line) => [
      "Piloto local · Dados fictícios",
      String(report.year),
      String(report.term),
      report.version ?? "Sem prova",
      report.kind === "class" ? report.name : report.grade + "º ano",
      ...line,
    ]),
  ];
  return (
    "\uFEFF" +
    data.map((row) => row.map(csvCell).join(";")).join("\r\n") +
    "\r\n"
  );
}
const ink = rgb(0.16, 0.15, 0.26),
  purple = rgb(0.33, 0.22, 0.75),
  muted = rgb(0.33, 0.32, 0.43),
  pale = rgb(0.95, 0.94, 1);
const text = (s: string) => s.replace(/[^\x20-\x7e\xa0-\xff–—…]/g, " ").trim();
export async function reportPdf(report: Report) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let p: PDFPage,
    y = 0;
  const { title } = table(report);
  const place = (
    s: string,
    x: number,
    top: number,
    size = 10,
    heavy = false,
    color = ink,
  ) =>
    p.drawText(text(s), { x, y: top, size, font: heavy ? bold : font, color });
  function page() {
    p = pdf.addPage([595, 842]);
    p.drawRectangle({ x: 0, y: 831, height: 11, width: 595, color: purple });
    place("FLUÊNCIA MATEMÁTICA   /   PILOTO LOCAL", 36, 792, 10, true, purple);
    place(title, 36, 760, 19, true);
    place(
      report.year +
        "   ·   " +
        report.term +
        "º bimestre   ·   " +
        (report.version ?? "Sem aplicação"),
      36,
      738,
      11,
      false,
      muted,
    );
    place(
      "Dados fictícios   ·   Uso pedagógico restrito   ·   Critérios experimentais",
      36,
      26,
      9,
      false,
      muted,
    );
    place("Pág. " + pdf.getPageCount(), 516, 26, 9, true, purple);
    y = 704;
  }
  function line(s: string, heavy = false) {
    let value = "";
    for (const word of text(s).split(" ")) {
      const test = value ? value + " " + word : word;
      if ((heavy ? bold : font).widthOfTextAtSize(test, 11) > 515 && value) {
        if (y < 58) page();
        place(value, 36, y, 11, heavy, heavy ? purple : ink);
        y -= 16;
        value = word;
      } else value = test;
    }
    if (y < 58) page();
    place(value, 36, y, 11, heavy, heavy ? purple : ink);
    y -= 18;
  }
  page();
  if (report.kind === "aggregate") {
    line(
      "Parcela com nível 3 ou 4 entre os perfis com nível calculado em cada dimensão.",
    );
    line(
      "Percentuais protegidos quando um dos grupos tem menos de 10 pessoas.",
    );
    y -= 12;
    for (const r of report.rows) {
      if (y < 110) page();
      line(r.name, true);
      line(
        dimensions
          .map((k) => titles[k] + " · " + rate(r.rates?.[k]))
          .join("      /      "),
      );
      y -= 9;
    }
  } else {
    const reviewed = report.rows.filter((r) => r.result);
    line(
      "Estudantes  " +
        report.rows.length +
        "     ·     Entregas  " +
        report.rows.filter((r) => r.submitted).length +
        "     ·     Revisões  " +
        reviewed.length,
    );
    line(
      "Níveis 1 Inicial, 2 Em desenvolvimento, 3 Consolidado, 4 Avançado. Traço indica ausência de nível.",
    );
    y -= 10;
    for (const r of report.rows) {
      if (y < 145) page();
      p!.drawRectangle({
        x: 30,
        y: y - 6,
        width: 535,
        height: 19,
        color: pale,
      });
      line(r.name + "   ·   " + r.status, true);
      if (r.result) {
        const { p: precision } = r.result;
        line(
          dimensions
            .map((k) => titles[k] + " " + (r.result![k].level ?? "—"))
            .join("    /    ") +
            "     ·     " +
            precision.correct +
            "/" +
            precision.n +
            " acertos elegíveis",
        );
        line(r.result.summary + "   ·   " + priority(r.result));
        line("Próximo passo · " + r.review?.next);
        if (report.individual) {
          y -= 10;
          line("Base da revisão", true);
          const log = r.revisions[0];
          if (log) {
            const c = log.cuts;
            line(
              "Revisão " +
                log.revision +
                " de " +
                day(log.when) +
                "   ·   " +
                log.version,
            );
            line(
              "Atenção até " +
                c.attention +
                "%   ·   N2 a partir de " +
                c.developing +
                "%   ·   N3 a partir de " +
                c.consolidated +
                "%   ·   N4 acima de " +
                c.advanced +
                "%",
            );
          }
          if (precision.pending) line("Precisão · " + precision.pending);
          line(
            "Cobertura · " +
              precision.n +
              " de " +
              precision.total +
              " respostas independentes",
          );
          for (const k of ["e", "f"] as const) {
            const value = r.result[k];
            line(
              titles[k] +
                " · " +
                value.n +
                "/4 observações. Nível 3 ou superior em " +
                value.d3 +
                ". " +
                value.pending,
            );
          }
          line(
            "Prática formativa fora da prova · Registros " + r.practice.length,
          );
          for (const f of r.followUps)
            line(
              f.action +
                " · " +
                day(f.due) +
                " · " +
                (f.outcome ?? "Em aberto"),
            );
        }
      }
      y -= 14;
    }
    if (report.skills.length && reviewed.length) {
      if (y < 95 + report.skills.length * 18) page();
      line(
        "Habilidades · acertos em respostas elegíveis das provas revisadas",
        true,
      );
      for (const sk of report.skills)
        line(
          sk.code +
            "    " +
            (sk.n ? sk.hits + "/" + sk.n : "Sem resposta elegível") +
            "    " +
            (sk.sources[0]?.topic ?? "") +
            "    " +
            [...new Set(sk.sources.map((source) => source.ref))].join(" / "),
        );
    }
  }
  return pdf.save();
}
