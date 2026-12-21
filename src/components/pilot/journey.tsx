"use client";
import { clearPending, getPending, storePending } from "./pending";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import Image from "next/image";
import { chapters } from "@/lib/pilot/chapters";
import type { Grade } from "@/lib/pilot/forms";
import { methods, statusLabels, type Probe } from "@/lib/pilot/exam";
import type { PupilExam } from "@/lib/pilot/exam-server";
import { Listen } from "./access";
import { questionText, training } from "@/lib/pilot/speech";
import { Visual } from "./visual";
import s from "./journey.module.css";

export function Journey({
  grade,
  exams,
  done,
  initial,
  now,
}: {
  grade: Grade;
  exams: PupilExam[];
  done: string[];
  initial: number;
  now: string;
}) {
  const [term, choose] = useState(initial);
  const [records, set] = useState(exams);
  const chapter = chapters[grade][term - 1];
  const exam = records.find((e) => e.term === term);
  const [busy, wait] = useState(false),
    [message, warn] = useState("");
  const [offline, disconnect] = useState(false);
  const lock = useRef(false);
  useEffect(() => {
    const check = () => disconnect(!navigator.onLine);
    window.addEventListener("online", check);
    window.addEventListener("offline", check);
    return () => {
      window.removeEventListener("online", check);
      window.removeEventListener("offline", check);
    };
  }, []);
  const [pending, queue] = useState<string | null>(null);
  const [checking, check] = useState(true);
  useEffect(() => {
    let live = true;
    async function restore() {
      try {
        const previous = exam ? await getPending(exam) : null;
        if (live) queue(previous);
      } catch {
        if (live)
          warn(
            "O navegador não conseguiu recuperar o envio. Confira a questão com o professor.",
          );
      } finally {
        if (live) check(false);
      }
    }
    void restore();
    return () => {
      live = false;
    };
  }, [exam]);
  async function send(body: string) {
    if (lock.current || !exam) return;
    lock.current = true;
    wait(true);
    warn("");
    const protect =
      exam.status === "ACTIVE" && JSON.parse(body).kind !== "pause";
    const stored = protect && (await storePending(exam, body));
    try {
      const response = await fetch("/api/pilot/exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 409 || response.status === 400) {
          clearPending(exam);
          queue(null);
        }
        warn(data.error);
        return;
      }
      clearPending(exam);
      queue(null);
      set(records.map((e) => (e.id === exam.id ? data.attempt : e)));
    } catch {
      if (protect) queue(body);
      warn(
        stored
          ? "Envio pendente nesta aba. Ao reconectar, vamos tentar novamente."
          : "Envio sem confirmação. Mantenha a página aberta e tente novamente quando a conexão voltar.",
      );
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  const reconnect = useEffectEvent(() => {
    if (pending) void send(pending);
  });
  useEffect(() => {
    if (!pending) return;
    window.addEventListener("online", reconnect);
    return () => window.removeEventListener("online", reconnect);
  }, [pending]);
  async function post(kind: string, values: Record<string, unknown> = {}) {
    if (!exam || pending) return;
    await send(
      JSON.stringify({ kind, id: exam.id, revision: exam.revision, ...values }),
    );
  }
  const expired =
    exam &&
    exam.deadline < now &&
    ["READY", "PAUSED", "ACTIVE"].includes(exam.status);
  const active = exam?.status === "ACTIVE" && !expired;
  return (
    <section className={s.journey} data-testing={active}>
      <div className={s.heading}>
        <div>
          <small>MINHA TRILHA · {grade}º ANO</small>
          <h2>{term}º bimestre</h2>
        </div>
        {!active && (
          <div className={s.terms}>
            {[1, 2, 3, 4].map((i) => (
              <button
                key={i}
                disabled={busy}
                aria-label={i + "º bimestre"}
                aria-pressed={i === term}
                onClick={() => {
                  choose(i);
                  warn("");
                }}
              >
                {i}º
              </button>
            ))}
          </div>
        )}
      </div>
      {!active && (
        <div className={s.story}>
          <div className={s.cover}>
            <Image
              src={"/games/vida-matematica/" + chapter.scenes[0].background}
              fill
              loading="eager"
              sizes="360px"
              alt=""
              unoptimized
            />
            <Image
              loading="eager"
              src="/games/vida-matematica/sprites/fernanda-apontando.webp"
              width={136}
              height={204}
              alt=""
              unoptimized
            />
          </div>
          <div>
            <small>
              VIDA MATEMÁTICA ·{" "}
              {done.includes(chapter.id) ? "CONCLUÍDA" : "MISSÃO"}
            </small>
            <h3>{chapter.title}</h3>
            <p>{chapter.description}</p>
            <a
              className={s.action}
              href={"/aluno/jogos/vida-matematica#" + chapter.id}
            >
              {done.includes(chapter.id) ? "Rever missão" : "Jogar missão"} →
            </a>
          </div>
        </div>
      )}
      <div className={s.test}>
        <div className={s.heading}>
          <h3>
            Avaliação {exam?.variant === "R" ? "de reposição" : "bimestral"}
          </h3>
          {exam && (
            <span>
              {expired ? "Prazo encerrado" : statusLabels[exam.status]}
            </span>
          )}
        </div>
        {!exam ? (
          <p>O professor vai avisar quando a avaliação estiver disponível.</p>
        ) : expired ? (
          <p>Converse com o professor sobre uma nova oportunidade.</p>
        ) : active ? (
          <fieldset disabled={busy || !!pending || checking}>
            <Attempt key={exam.id + exam.revision} exam={exam} post={post} />
          </fieldset>
        ) : ["READY", "PAUSED"].includes(exam.status) ? (
          <>
            <p>
              {exam.count > 0
                ? exam.count + " de " + exam.total + " respostas guardadas. "
                : exam.total + " questões em dois blocos. "}
              Sem cronômetro. Você pode fazer pausas.
            </p>
            <p>
              Até{" "}
              {new Date(exam.deadline).toLocaleString("pt-BR", {
                timeZone: "America/Fortaleza",
                dateStyle: "short",
                timeStyle: "short",
              })}{" "}
              · horário de Fortaleza.
            </p>
            <details>
              <summary>Treinar os controles</summary>
              <Training />
            </details>
            <button
              className={s.action}
              disabled={busy}
              onClick={() => post("start")}
            >
              {exam.status === "READY"
                ? "Começar avaliação"
                : "Retomar avaliação"}
            </button>
          </>
        ) : (
          <>
            <p>
              {exam.next
                ? "Próximo passo sugerido pelo professor"
                : "Sua avaliação foi recebida. O professor vai rever suas respostas."}
            </p>
            {exam.next && (
              <>
                <h3>{exam.next}</h3>
                <Listen text={exam.next} />
              </>
            )}
          </>
        )}
        {pending && (
          <button
            className={s.action}
            disabled={busy}
            onClick={() => send(pending)}
          >
            Reenviar confirmação
          </button>
        )}
        {offline && (
          <p role="alert">
            Sem conexão. Mantenha esta página aberta até poder salvar.
          </p>
        )}
        {busy && <p role="status">Salvando…</p>}
        {message && <p role="alert">{message}</p>}
      </div>
    </section>
  );
}
function Training() {
  const [selected, pick] = useState(false);
  return (
    <div>
      <p>Toque no círculo. Este treino não vale pontos.</p>
      <Listen text={training} />
      <button aria-label="Círculo" onClick={() => pick(true)}>
        ◯
      </button>
      {selected && <p role="status">Muito bem! Agora você pode começar.</p>}
    </div>
  );
}
function Attempt({
  exam,
  post,
}: {
  exam: PupilExam;
  post: (kind: string, values?: Record<string, unknown>) => Promise<void>;
}) {
  const [choice, pick] = useState<number | null | undefined>();
  const [aid, help] = useState(false);
  const [read, mark] = useState(false);
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  const q = exam.item;
  return (
    <>
      <progress
        value={exam.count}
        max={exam.total}
        aria-label="Respostas confirmadas"
      />
      <div className={s.heading}>
        <small>
          {exam.count} de {exam.total} confirmadas
        </small>
        <button onClick={() => post("pause")}>Pausar</button>
      </div>
      {!q ? (
        <>
          <h3 ref={ref} tabIndex={-1}>
            Tudo pronto para entregar?
          </h3>
          <p>Depois da entrega, suas respostas seguirão para o professor.</p>
          <button className={s.action} onClick={() => post("submit")}>
            Entregar avaliação
          </button>
        </>
      ) : (
        <>
          <small>
            BLOCO {q.id[0]} · QUESTÃO {q.id.slice(1)}
          </small>
          <h3 ref={ref} tabIndex={-1}>
            {q.prompt}
          </h3>
          <Listen onRead={() => mark(true)} text={questionText(q)} />
          <Visual visual={q.visual} />
          {q.probing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                const probe = {
                  first: data.get("first") || null,
                  second: data.get("second") || null,
                  work: data.get("work"),
                  otherWork: data.get("otherWork"),
                } as Probe;
                void post("probe", { item: q.id, probe });
              }}
            >
              <p>
                {q.choice === null
                  ? "Questão sem resposta."
                  : "Você escolheu " + q.options[q.choice] + "."}{" "}
                Agora mostre seu raciocínio. Pode falar, desenhar ou usar
                objetos com o professor.
              </p>
              {["first", "second"].map((key, i) => (
                <div className={s.fields} key={key}>
                  <label>
                    {i ? "Consegue mostrar outro jeito?" : "Como você pensou?"}
                    <select name={key}>
                      <option value="">Prefiro não informar</option>
                      {methods.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {i ? "Outro cálculo" : "Meu cálculo"} (opcional)
                    <input
                      maxLength={64}
                      name={i ? "otherWork" : "work"}
                      placeholder="Números e sinais"
                    />
                  </label>
                </div>
              ))}
              <button className={s.action}>Guardar e continuar</button>
            </form>
          ) : (
            <>
              <div className={s.options}>
                {q.options.map((opt, i) => (
                  <button
                    key={opt}
                    aria-pressed={i === choice}
                    onClick={() => pick(i)}
                  >
                    <strong>{"ABC"[i]}</strong>
                    <span className={q.visual === "money" ? "pilot-note" : ""}>
                      {opt}
                    </span>
                  </button>
                ))}
              </div>
              <label>
                <input
                  type="checkbox"
                  checked={aid}
                  onChange={(e) => help(e.target.checked)}
                />{" "}
                Recebi uma dica de matemática antes de responder. Ouvir a
                leitura não conta como dica.
              </label>
              <div className={s.heading}>
                <button
                  onClick={() => pick(null)}
                  aria-pressed={choice === null}
                >
                  Deixar em branco
                </button>
                <button
                  disabled={choice === undefined}
                  className={s.action}
                  onClick={() =>
                    post("answer", { choice, aid, item: q.id, read })
                  }
                >
                  {choice === null
                    ? "Confirmar em branco"
                    : "Confirmar resposta"}
                </button>
              </div>
              <small>
                Confira antes de confirmar. Depois, não dá para trocar a
                resposta.
              </small>
            </>
          )}
        </>
      )}
    </>
  );
}
