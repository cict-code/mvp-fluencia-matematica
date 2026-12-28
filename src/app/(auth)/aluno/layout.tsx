import { Access } from "@/components/pilot/access";
import { enrollment } from "@/lib/pilot/enrollment";
import { StudentShell } from "@/components/student-shell";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { AvatarProvider } from "@/components/avatar";
import { parseAvatar } from "@/lib/avatar-options";

export default function AlunoLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p role="status">Carregando...</p>}><StudentArea>{children}</StudentArea></Suspense>;
}

async function StudentArea({ children }: { children: React.ReactNode }) {
  const user = await requireRole("STUDENT");
  const pupil=await enrollment(user);
  return <AvatarProvider initialAvatar={parseAvatar(user.avatar)}><StudentShell firstName={user.firstName} schoolName={user.school?.name ?? "Escola"}>{pupil&&<Access id={user.id} supports={pupil.supports}/>}{children}</StudentShell></AvatarProvider>;
}
