import type { VidaStage, VidaAnswer } from "../vida-matematica";
export const fair: Record<string, string> = {
  "macas-total": "EF04MA06",
  "total-compra": "EF04MA03",
  troco: "EF04MA25",
};
// Chamar após gradeVida. A correção final obrigatória não substitui a primeira tentativa.
export function fairEvents(
  stage: VidaStage,
  answers: VidaAnswer[],
  targets = fair,
) {
  if (targets === fair && stage.id !== "feira-01") return [];
  return stage.beats.flatMap((beat) => {
    if (beat.type !== "challenge" || !targets[beat.id]) return [];
    const attempts = answers.filter((a) => a.challengeId === beat.id);
    return [
      {
        code: targets[beat.id],
        opportunity: "vida:" + stage.id + ":" + beat.id,
        initialChoice: attempts[0].choice,
        correct: attempts[0].choice === beat.correct,
        assisted: attempts.length > 1,
        attempts: attempts.length,
        elapsedMs: attempts[0].elapsedMs,
      },
    ];
  });
}
