import { z } from "zod";
import { marks, strategies, ordered, blueprint } from "./analysis";
const rating = z.int().min(1).max(4).nullable();
const cut = z.int().min(0).max(99);
export const sampleSchema = z
  .strictObject({
    grade: z.union([z.literal(2), z.literal(5)]),
    answers: z.array(z.enum(marks)).max(12),
    efficiency: z.array(rating).length(4),
    flexibility: z.array(rating).length(4),
    confirmed: z.boolean(),
    cuts: z
      .strictObject({
        attention: cut,
        developing: cut,
        consolidated: cut,
        advanced: cut,
      })
      .refine(ordered),
  })
  .refine((s) => s.answers.length === blueprint(s.grade).length);
const placement = {
  classId: z.uuid(),
  placementId: z.string().regex(/^F0[47]-\d{4}$/),
};
export const command = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("coverage"),
    ...placement,
    state: z.enum(["PLANNED", "TAUGHT"]).nullable(),
  }),
  z.strictObject({
    kind: z.literal("observation"),
    ...placement,
    id: z.uuid(),
    studentId: z.uuid(),
    answer: z.enum(["Acerto", "Erro", "Pista prévia", "Sem resposta"]),
    strategy: z.enum(strategies).nullable(),
    efficiency: rating,
    flexibility: rating,
  }),
  z.strictObject({
    kind: z.literal("simulation"),
    classId: z.uuid(),
    id: z.uuid(),
    sample: sampleSchema,
  }),
  z.strictObject({
    kind: z.literal("period"),
    classId: z.uuid(),
    term: z.int().min(1).max(4),
    start: z.iso.date(),
    end: z.iso.date(),
  }),
]);
