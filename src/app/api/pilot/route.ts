import { currentUser } from "@/lib/auth";
import {
  ApiError,
  body,
  errorResponse,
  headers,
  mutation,
} from "@/lib/coordination-server";
import { pilotEnabled } from "@/lib/pilot/local";
import { savePilot } from "@/lib/pilot/server";

export async function POST(request: Request) {
  try {
    if (!pilotEnabled()) throw new ApiError(404, "Indisponível.");
    mutation(request);
    const user = await currentUser();
    if (!user) throw new ApiError(401, "Entre novamente.");
    await savePilot(user, await body(request));
    return Response.json({ saved: true }, { headers });
  } catch (error) {
    return errorResponse(error);
  }
}
