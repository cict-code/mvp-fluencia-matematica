import { createHash } from "node:crypto";
import { chapters } from "./chapters";
import { directions } from "./exam";
import { explanation } from "./payment";
import { beatText, narration, paymentText, training } from "./speech";
import type { Grade } from "./forms";

export function clip(text: string) {
  return createHash("sha256").update(narration(text)).digest("hex");
}
export function practiceLines(grade: Grade) {
  const lines = new Set<string>([training, ...directions]);
  if (grade === 2) {
    lines.add(paymentText);
    lines.add(explanation);
  }
  for (const chapter of chapters[grade])
    for (const beat of chapter.beats) {
      for (const state of [null, "wrong", "correct"] as const)
        lines.add(beatText(beat, state, "Fernanda"));
    }
  return lines;
}
