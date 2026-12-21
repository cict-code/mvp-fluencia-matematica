import type { VidaBeat } from "../vida-matematica";
import { spoken, prompt } from "./payment";

export const training = "Toque no círculo. Este treino não vale pontos.";
export const paymentText = [
  prompt,
  ...spoken.map((w, i) => "Grupo " + "ABC"[i] + ". " + w),
].join(". ");
export function questionText(q: {
  prompt: string;
  visual: string;
  options: string[];
  probing: boolean;
}) {
  const [type, data] = q.visual.split(":");
  const visual =
    data && type !== "dots"
      ? data
          .replaceAll("|", ". ")
          .replaceAll(",", " ")
          .replace("?", "espaço vazio")
      : "";
  return [
    q.prompt,
    visual,
    ...q.options.map((o, i) => "Opção " + "ABC"[i] + ". " + o),
    q.probing ? "Como você pensou? Consegue mostrar outro jeito?" : "",
  ].join(". ");
}
export function beatText(
  beat: VidaBeat,
  feedback: "wrong" | "correct" | null,
  character: string,
) {
  return [
    beat.text.replaceAll("{personagem}", character),
    ...(beat.type === "challenge"
      ? [
          beat.prompt,
          ...beat.options,
          feedback === "wrong"
            ? beat.hint
            : feedback === "correct"
              ? beat.explanation
              : "",
        ]
      : []),
  ].join(". ");
}
export function narration(text: string) {
  return text
    .replace(
      /R\$\s*(\d+)(?:,(\d+))?/g,
      (_, v, c) =>
        v +
        (v === "1" ? " real" : " reais") +
        (c ? " e " + c + " centavos" : ""),
    )
    .replace(/(\d+)h(\d+)/g, "$1 horas e $2 minutos")
    .replace(/(\d+)\s*\+\s*/g, "$1 mais ")
    .replace(/(\d+)\/(\d+)/g, "$1 sobre $2")
    .replace(/(\d+)\s*%/g, "$1 por cento")
    .replace(/(\d+)\s*cm\b/g, "$1 centímetros")
    .replace(/(\d+)\s*mL\b/g, "$1 mililitros")
    .replace(/(\d+)\s*kg\b/g, "$1 quilogramas")
    .replace(/\s+/g, " ")
    .trim();
}
