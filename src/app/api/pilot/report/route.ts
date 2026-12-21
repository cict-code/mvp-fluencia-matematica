import { currentUser } from "@/lib/auth";
import {
  ApiError,
  body,
  errorResponse,
  headers,
  mutation,
} from "@/lib/coordination-server";
import { pilotEnabled } from "@/lib/pilot/local";
import { command, loadReport, recordAction } from "@/lib/pilot/report-server";
import { reportCsv, reportPdf } from "@/lib/pilot/report-export";

export async function POST(request: Request) {
  try {
    if (!pilotEnabled()) throw new ApiError(404, "Indisponível.");
    mutation(request);
    const user = await currentUser();
    if (!user) throw new ApiError(401, "Entre novamente.");
    const parsed = command.safeParse(await body(request));
    if (!parsed.success)
      throw new ApiError(400, "Confira os campos, o período e a seleção.");
    const cmd = parsed.data;
    if (!("format" in cmd)) {
      await recordAction(user, cmd);
      return Response.json({ saved: true }, { headers });
    }
    const report = await loadReport(user, cmd);
    if (cmd.format === "view") return Response.json(report, { headers });
    const pdf = cmd.format === "pdf";
    return new Response(
      pdf ? new Uint8Array(await reportPdf(report)) : reportCsv(report),
      {
        headers: {
          ...headers,
          "Content-Type": pdf ? "application/pdf" : "text/csv; charset=utf-8",
          "Content-Disposition":
            'attachment; filename="fluencia-' +
            report.year +
            "-b" +
            report.term +
            "." +
            cmd.format +
            '"',
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      ["P2002", "P2034"].includes(String(error.code))
    )
      return errorResponse(
        new ApiError(409, "Registro já salvo ou alterado. Atualize o painel."),
      );
    return errorResponse(error);
  }
}
