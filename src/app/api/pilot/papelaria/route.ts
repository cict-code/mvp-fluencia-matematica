import { currentUser } from "@/lib/auth";
import {
  ApiError,
  body,
  errorResponse,
  headers,
  mutation,
} from "@/lib/coordination-server";
import { pilotEnabled } from "@/lib/pilot/local";
import { recordPayment } from "@/lib/pilot/payment-server";

export async function POST(request: Request) {
  try {
    if (!pilotEnabled()) throw new ApiError(404, "Indisponível.");
    mutation(request);
    const user = await currentUser();
    if (!user) throw new ApiError(401, "Entre novamente.");
    const result = await recordPayment(user, await body(request));
    return Response.json(result, { headers });
  } catch (error) {
    return errorResponse(error);
  }
}
