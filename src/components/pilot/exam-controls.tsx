"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { StaffGroup } from "@/lib/pilot/exam-server";
import { supportLabels } from "@/lib/pilot/exam";

export type Send = (cmd: Record<string, unknown>) => Promise<void>;
export function useExamAction() {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [message, say] = useState("");
  const send: Send = async (cmd) => {
    start(async () => {
      say("");
      try {
        const res = await fetch("/api/pilot/exam", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cmd),
        });
        const data = await res.json();
        if (!res.ok) {
          say(data.error);
          return;
        }
        toast.success("Alteração salva.");
        router.refresh();
      } catch {
        say("Envio sem confirmação. Atualize a página para verificar.");
      }
    });
  };
  return { send, busy, message, say };
}
type Student = StaffGroup["roster"][number];
export function plan(st: Student) {
  return st.supports.length
    ? st.supports
        .map((v) => supportLabels[v as keyof typeof supportLabels])
        .join(", ") +
        " · validade " +
        st.validUntil
    : "Recursos universais";
}
export function Days() {
  return (
    <label>
      Prazo em dias
      <input
        type="number"
        required
        name="days"
        defaultValue="7"
        min="1"
        max="15"
      />
    </label>
  );
}
