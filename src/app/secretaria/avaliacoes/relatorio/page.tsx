import { Suspense } from "react";
import { AssessmentReportPage } from "../../_components/assessments/report";

export const metadata = { title: "Relatório de avaliação" };
export default function RelatorioAvaliacaoPage() {
  return (
    <Suspense fallback={<p role="status">Carregando relatório…</p>}>
      <AssessmentReportPage />
    </Suspense>
  );
}
