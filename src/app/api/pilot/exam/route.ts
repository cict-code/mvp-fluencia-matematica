import { currentUser } from "@/lib/auth";
import {
  ApiError,
  body,
  errorResponse,
  headers,
  mutation,
} from "@/lib/coordination-server";
import { pilotEnabled } from "@/lib/pilot/local";
import { applyExam } from "@/lib/pilot/exam-server";

export async function POST(request: Request) {
  try {
    if (!pilotEnabled()) throw new ApiError(404, "Indisponível.");
    mutation(request);
    const user = await currentUser();
    if (!user) throw new ApiError(401, "Entre novamente.");
    return Response.json(await applyExam(user, await body(request)), {
      headers,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      ["P2002", "P2025", "P2034"].includes(String(error.code))
    )
      return errorResponse(
        new ApiError(409, "Este registro mudou. Atualize antes de continuar."),
      );
    return errorResponse(error);
  }
}
