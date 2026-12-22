import { pilotEnabled } from "@/lib/pilot/local";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { TeacherShell } from "@/components/teacher-shell";
import "./teacher.css";

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p role="status">Carregando área do professor...</p>}><AuthenticatedTeacher>{children}</AuthenticatedTeacher></Suspense>;
}
async function AuthenticatedTeacher({ children }: { children: React.ReactNode }) {
  const user = await requireRole("TEACHER");
  return <TeacherShell pilot={pilotEnabled()} identity={{ id: user.id, firstName: user.firstName, lastName: user.lastName, schoolName: user.school?.name ?? "Escola", schoolId: user.schoolId ?? "" }}>{children}</TeacherShell>;
}
