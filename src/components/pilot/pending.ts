import { CompactEncrypt, compactDecrypt, base64url } from "jose";
import type { PupilExam } from "@/lib/pilot/exam-server";

// Uma única confirmação por tentativa. A chave só volta após reautenticação.
// Não persistir respostas em claro, dados de perfil ou gabaritos.
const slot = (exam: PupilExam) => "fm:pendente:v1:" + exam.id;
export function clearPending(exam: PupilExam) {
  try {
    sessionStorage.removeItem(slot(exam));
  } catch {}
}
export async function storePending(exam: PupilExam, body: string) {
  if (!exam.queueKey) return false;
  try {
    const encrypted = await new CompactEncrypt(new TextEncoder().encode(body))
      .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
      .encrypt(base64url.decode(exam.queueKey));
    sessionStorage.setItem(slot(exam), encrypted);
    return true;
  } catch {
    return false;
  }
}
export async function getPending(exam: PupilExam) {
  if (!exam.queueKey) return null;
  const token = sessionStorage.getItem(slot(exam));
  if (!token) return null;
  const { plaintext } = await compactDecrypt(
    token,
    base64url.decode(exam.queueKey),
    {
      keyManagementAlgorithms: ["dir"],
      contentEncryptionAlgorithms: ["A256GCM"],
    },
  );
  const body = new TextDecoder().decode(plaintext);
  const cmd = JSON.parse(body);
  if (
    cmd.id === exam.id &&
    cmd.revision === exam.revision &&
    ["answer", "probe", "submit"].includes(cmd.kind)
  )
    return body;
  clearPending(exam);
  return null;
}
