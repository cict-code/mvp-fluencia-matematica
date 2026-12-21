import type { PilotStatus } from "@prisma/client";
import type { Question, Variant } from "./forms";
import { analyze, defaults } from "./analysis";
import { z } from "zod";

export const supportLabels = {
  large: "Texto maior",
  contrast: "Alto contraste",
  still: "Menos movimento",
  reader: "Leitura em voz alta",
  pause: "Pausas",
  oral: "Demonstração oral ou com materiais",
};
export const supports = z.enum([
  "large",
  "contrast",
  "still",
  "reader",
  "pause",
  "oral",
]);
export const statusLabels: Record<PilotStatus, string> = {
  READY: "Disponível",
  ACTIVE: "Em andamento",
  PAUSED: "Em pausa",
  SUBMITTED: "Aguardando revisão",
  REVIEWED: "Revisada",
  RELEASED: "Devolutiva disponível",
  INVALID: "Substituída",
};
export const directions = [
  "Experimentar outra representação",
  "Revisar os cálculos com materiais",
  "Comparar dois caminhos",
  "Explicar uma solução para a turma",
  "Resolver um novo desafio",
  "Combinar nova observação acessível",
] as const;
export const methods = [
  "Contei",
  "Desenhei",
  "Separei em partes",
  "Fiz uma conta",
  "Usei objetos",
  "Calculei de cabeça",
  "Expliquei para o professor",
  "Outro jeito",
] as const;
export const reasons = [
  "Ausência",
  "Interrupção técnica",
  "Barreira de acesso",
  "Aplicação invalidada",
] as const;
const answer = z.int().min(0).max(2).nullable();
const rating = z.int().min(1).max(4).nullable();
const method = z.enum(methods).nullable();
const work = z
  .string()
  .trim()
  .max(64)
  .regex(/^[\d\s+*/×÷=−.,()<>%\-]*$/);
const probe = z.strictObject({
  first: method,
  second: method,
  work,
  otherWork: work,
});
const review = z.strictObject({
  efficiency: z.array(rating).length(4),
  flexibility: z.array(rating).length(4),
  confirmed: z.boolean(),
  next: z.enum(directions),
});
export type Probe = z.infer<typeof probe>;
export type Review = z.infer<typeof review>;
export type Entry = {
  id: string;
  choice: number | null;
  aid: boolean;
  read: boolean;
  probe?: Probe;
};
export type Forms = Record<Variant, Question[]>;
const attempt = { id: z.uuid(), revision: z.int().nonnegative() };
const target = { classId: z.uuid() };
export const examCommand = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("publish"),
    ...target,
    term: z.int().min(1).max(4),
    days: z.int().min(1).max(15),
    checked: z.literal(true),
  }),
  z.strictObject({
    kind: z.literal("access"),
    ...target,
    studentId: z.uuid(),
    validUntil: z.iso.date(),
    supports: z.array(supports).max(6),
  }),
  z.strictObject({ kind: z.literal("start"), ...attempt }),
  z.strictObject({ kind: z.literal("pause"), ...attempt }),
  z.strictObject({
    kind: z.literal("answer"),
    ...attempt,
    item: z.string().regex(/^[AB][1-6]$/),
    choice: answer,
    aid: z.boolean(),
    read: z.boolean(),
  }),
  z.strictObject({
    kind: z.literal("probe"),
    ...attempt,
    item: z.string().regex(/^[AB][1-6]$/),
    probe,
  }),
  z.strictObject({ kind: z.literal("submit"), ...attempt }),
  z.strictObject({ kind: z.literal("review"), ...attempt, review }),
  z.strictObject({ kind: z.literal("release"), ...attempt }),
  z.strictObject({
    kind: z.literal("replace"),
    ...attempt,
    reason: z.enum(reasons),
    days: z.int().min(1).max(15),
  }),
]);
export type ExamCommand = z.infer<typeof examCommand>;
export function cursor(items: Question[], entries: Entry[]) {
  const last = entries.at(-1);
  const probing = Boolean(
    last && items[entries.length - 1].family && !last.probe,
  );
  return { probing, index: entries.length - Number(probing) };
}
export function move(
  status: PilotStatus,
  items: Question[],
  entries: Entry[],
  cmd: ExamCommand,
): { status: PilotStatus; entries: Entry[] } | null {
  if (cmd.kind === "start" && (status === "READY" || status === "PAUSED"))
    return { status: "ACTIVE", entries };
  if (status !== "ACTIVE") return null;
  if (cmd.kind === "pause") return { status: "PAUSED", entries };
  const { probing, index } = cursor(items, entries);
  const item = items[index];
  if (cmd.kind === "submit" && !item) return { status: "SUBMITTED", entries };
  if (!item || !("item" in cmd) || cmd.item !== item.id) return null;
  if (cmd.kind === "probe" && probing) {
    return {
      status,
      entries: [
        ...entries.slice(0, -1),
        { ...entries[index], probe: cmd.probe },
      ],
    };
  }
  if (cmd.kind === "answer" && !probing) {
    const next = [
      ...entries,
      { id: item.id, choice: cmd.choice, aid: cmd.aid, read: cmd.read },
    ];
    return {
      status:
        !item.family && next.length === items.length / 2 ? "PAUSED" : status,
      entries: next,
    };
  }
  return null;
}
export function score(
  grade: 2 | 5,
  items: Question[],
  entries: Entry[],
  review: Review,
  cuts = defaults,
) {
  if (
    entries.length !== items.length ||
    entries.some(
      (e, i) => e.id !== items[i].id || (items[i].family && !e.probe),
    )
  )
    throw Error("Tentativa incompleta");
  return analyze(
    {
      grade,
      cuts,
      answers: entries.map((e, i) =>
        e.aid
          ? "Pista prévia"
          : e.choice === null
            ? "Sem resposta"
            : e.choice === items[i].correct
              ? "Acerto"
              : "Erro",
      ),
      confirmed: review.confirmed,
      efficiency: review.efficiency,
      flexibility: review.flexibility,
    },
    items,
  );
}
export function studentItem(items: Question[], entries: Entry[]) {
  const { index, probing } = cursor(items, entries);
  const q = items[index];
  if (!q) return null;
  return {
    id: q.id,
    prompt: q.prompt,
    options: q.options,
    visual: q.visual,
    probing,
    index,
    choice: probing ? entries[index].choice : null,
  };
}
