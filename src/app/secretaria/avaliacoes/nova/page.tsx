import { Suspense } from "react";
import { AssessmentEditorPage } from "../../_components/assessments/editor";

export const metadata = { title: "Editor de avaliações" };
export default function AvaliacaoNovaPage() {
  return (
    <Suspense fallback={<p role="status">Abrindo editor…</p>}>
      <AssessmentEditorPage />
    </Suspense>
  );
}
