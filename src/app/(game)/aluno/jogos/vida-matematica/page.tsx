import {enrollment} from "@/lib/pilot/enrollment";
import {pilotEnabled} from "@/lib/pilot/local";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { VidaMatematicaGame } from "@/components/vida-matematica-game";
import "./vida.css";

export default function VidaMatematicaPage() {
  return <Suspense fallback={<main className="vida-loading">Preparando sua aventura...</main>}><Game /></Suspense>;
}
async function Game() {
  const user = await requireRole("STUDENT");
  const pupil=await enrollment(user)
  if(pilotEnabled()&&!pupil)return <p>Esta aventura precisa de uma turma ativa de 2º ou 5º ano.</p>
  return <VidaMatematicaGame pupil={pupil} studentId={user.id} firstName={user.firstName} />;
}
