import { readFile } from "node:fs/promises";
import { currentUser } from "@/lib/auth";
import { pilotEnabled } from "@/lib/pilot/local";
import { enrollment } from "@/lib/pilot/enrollment";
import { myExams } from "@/lib/pilot/exam-server";
import { practiceLines, clip } from "@/lib/pilot/clips";
import { questionText } from "@/lib/pilot/speech";

export async function GET(request: Request) {
  const unavailable = () => new Response(null, { status: 404 });
  const id = new URL(request.url).searchParams.get("clip") ?? "";
  if (!pilotEnabled() || !/^[a-f0-9]{64}$/.test(id)) return unavailable();
  const user = await currentUser();
  if (!user || user.mustChangePassword) return unavailable();
  const pupil = await enrollment(user);
  if (!pupil) return unavailable();
  const practice = [...practiceLines(pupil.grade)].some(
    (line) => clip(line) === id,
  );
  if (
    !practice &&
    !(await myExams(user)).some(
      (e) => e.item && clip(questionText(e.item)) === id,
    )
  )
    return unavailable();
  try {
    const data = await readFile(".pilot-local/voice-v1/" + id + ".wav");
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "audio/wav",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return unavailable();
  }
}
