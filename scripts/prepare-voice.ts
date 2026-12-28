import { makeForm } from "../src/lib/pilot/forms";
import { practiceLines } from "../src/lib/pilot/clips";
import { narration, questionText } from "../src/lib/pilot/speech";

for (const grade of [2, 5] as const) {
  const lines = practiceLines(grade);
  for (const term of [1, 2, 3, 4])
    for (const variant of ["A", "R"] as const) {
      for (const q of makeForm(grade, term, variant)) {
        lines.add(questionText({ ...q, probing: false }));
        if (q.family) lines.add(questionText({ ...q, probing: true }));
      }
    }
  for (const line of lines) console.log(JSON.stringify(narration(line)));
}
