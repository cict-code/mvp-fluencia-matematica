import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { Question, Variant } from "./forms";

export async function examBooklet(
  items: Question[],
  grade: number,
  term: number,
  variant: Variant,
  withKey: boolean,
) {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const blue = rgb(0.1, 0.33, 0.58);
  const ink = rgb(0.11, 0.17, 0.23);
  const line = rgb(0.75, 0.8, 0.85);
  const title = `Avaliação do ${term}º bimestre`;
  const version = variant === "A" ? "Aplicação inicial" : "Reposição";
  doc.setTitle(`${title} · ${grade}º ano · ${version}`);
  for (let start = 0; start < items.length; start += 2) {
    const page = doc.addPage([595.28, 841.89]);
    let y = 794;
    const text = (value: string, size = 12, strong = false, x = 44) => {
      const font = strong ? bold : regular;
      let current = "";
      for (const word of value.split(" ")) {
        const next = current ? current + " " + word : word;
        if (current && font.widthOfTextAtSize(next, size) > 551 - x) {
          page.drawText(current, { x, y, size, font, color: ink });
          y -= size + 5;
          current = word;
        } else current = next;
      }
      page.drawText(current, { x, y, size, font, color: ink });
      y -= size + 5;
    };
    const rule = () =>
      page.drawLine({
        start: { x: 44, y },
        end: { x: 551, y },
        color: line,
        thickness: 0.7,
      });
    text("FLUÊNCIA MATEMÁTICA", 10, true);
    text(title, 22, true);
    text(
      `${grade}º ano   ·   ${version}   ·   ${withKey ? "Com gabarito" : "Caderno do aluno"}`,
      11,
    );
    if (start === 0) {
      y -= 8;
      text(
        "Nome: _______________________________________    Data: ____/____/______",
        12,
      );
      text("Marque uma alternativa em cada questão.", 11);
    }
    for (const [offset, q] of items.slice(start, start + 2).entries()) {
      y = 660 - offset * 303;
      rule();
      y -= 21;
      text(`Questão ${start + offset + 1}   ·   Bloco ${q.id[0]}`, 11, true);
      text(q.prompt, 14, true);
      const [kind, data] = q.visual.split(":");
      if (data && kind === "row") text(data.split("|").join("   |   "));
      if (data && kind === "dots") {
        for (const count of data.split(",").map(Number)) {
          for (let d = 0; d < count; d++)
            page.drawCircle({
              x: 49 + 12 * d,
              y: y + 3,
              size: 3.4,
              color: blue,
            });
          y -= 13;
        }
      }
      if (data && (kind === "table" || kind === "bars")) {
        const rows = data.split("|").map((row) => row.split(","));
        const max = Math.max(...rows.map(([, n]) => Number(n)));
        for (const [name, n] of rows) {
          if (kind === "bars")
            page.drawRectangle({
              x: 160,
              y,
              width: (110 * Number(n)) / max,
              height: 8,
              color: blue,
            });
          text(name + "   " + n, 11);
        }
      }
      y -= 5;
      q.options.forEach((option, index) => {
        const answer = withKey && index === q.correct;
        text(
          `${String.fromCharCode(65 + index)})   ${option}${answer ? "   [Gabarito]" : ""}`,
          12,
          answer,
        );
      });
      if (q.family) {
        y -= 9;
        text("Como você resolveu?", 11);
        rule();
        y -= 27;
        text("Há outro jeito de resolver?", 11);
        rule();
      }
    }
    y = 43;
    rule();
    y -= 15;
    text(
      `Fluência Matemática   ·   ${title}   ·   Página ${doc.getPageCount()} de ${Math.ceil(items.length / 2)}`,
      9,
    );
  }
  return doc.save();
}
