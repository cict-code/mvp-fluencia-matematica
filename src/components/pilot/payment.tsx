"use client";
import { paymentText } from "@/lib/pilot/speech";
import { Listen } from "./access";
import { useState } from "react";
import {
  methods,
  explanation,
  prompt,
  spoken,
  wallets,
} from "@/lib/pilot/payment";
import s from "./payment.module.css";

export function Payment({ previous }: { previous: boolean | null }) {
  const [result, show] = useState(previous);
  const [choice, pick] = useState<number | null>(null);
  const [method, select] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, tell] = useState("");
  async function submit() {
    setBusy(true);
    tell("");
    try {
      const res = await fetch("/api/pilot/papelaria", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choice, strategy: method || null }),
      });
      const data = await res.json();
      if (!res.ok || typeof data.correct !== "boolean") throw Error();
      window.speechSynthesis?.cancel();
      show(data.correct);
    } catch {
      tell("Não foi possível salvar. Confira a conexão e tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className={s.card}>
      <div className={s.head}>
        <div>
          <span>Prática · 1º bimestre</span>
          <h3>Na papelaria</h3>
        </div>
        <Listen text={result === null ? paymentText : explanation} />
      </div>
      {result === null ? (
        <>
          <p>{prompt}</p>
          <div className={s.wallets}>
            {wallets.map((wallet, i) => (
              <button
                key={i}
                aria-label={"Grupo " + "ABC"[i] + ". " + spoken[i]}
                disabled={busy}
                aria-pressed={choice === i}
                onClick={() => pick(i)}
              >
                <strong>{"ABC"[i]}</strong>
                {wallet.map((v, j) => (
                  <span data-value={v} key={j}>
                    R$ {v}
                  </span>
                ))}
              </button>
            ))}
          </div>
          <div className={s.bottom}>
            <label>
              Como você pensou?{" "}
              <select
                disabled={busy}
                value={method}
                onChange={(e) => select(e.target.value)}
              >
                <option value="">Prefiro não dizer</option>
                {methods.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
            <button
              className={s.confirm}
              disabled={busy || choice === null}
              onClick={submit}
            >
              {busy ? "Enviando…" : "Confirmar resposta"}
            </button>
          </div>
        </>
      ) : (
        <div role="status">
          <strong>{result ? "Você acertou!" : "Vamos conferir juntos?"}</strong>
          <p>{explanation}</p>
        </div>
      )}
      {message && <p role="status">{message}</p>}
    </article>
  );
}
