"use client";
import Link from "next/link";
import type { StudentAssessment } from "@/lib/pilot/exam-server";
import { directions, reasons, statusLabels } from "@/lib/pilot/exam";
import { levelNames } from "@/lib/pilot/analysis";
import { Days, plan, useExamAction, type Send } from "./exam-controls";
import { RatingGuide } from "./lab";
import { Visual } from "./visual";
import s from "./pilot.module.css";
import styles from "./assessments.module.css";

type Attempt = NonNullable<StudentAssessment["attempt"]>;
export function AssessmentDetail({
  data,
  classId,
  term,
}: {
  data: StudentAssessment;
  classId: string;
  term: number;
}) {
  const { send, busy, message } = useExamAction();
  const a = data.attempt;
  return (
    <section className={s.root}>
      <Link
        className={styles.back}
        href={`/professor/matriz-curricular?aba=avaliacoes&turma=${classId}&bimestre=${term}`}
      >
        ← Avaliações da turma
      </Link>
      <header className={styles.detailHead}>
        <span className={s.kicker}>
          {data.className} · {term}º bimestre
        </span>
        <h1>{data.student.name}</h1>
        <p>Apoios de acesso · {plan(data.student)}</p>
      </header>
      <fieldset className={s.studio} disabled={busy}>
        {message && <p role="alert">{message}</p>}
        <div className={s.box}>
          {a ? (
            <Review key={a.id + a.revision} attempt={a} send={send} />
          ) : (
            <div className={s.pad}>
              <h2>
                {data.published
                  ? "Sem aplicação neste bimestre"
                  : "Avaliação ainda não publicada"}
              </h2>
              <p>
                {data.published
                  ? "Este aluno não participou da publicação da avaliação."
                  : "A avaliação pode ser publicada na página da turma."}{" "}
                Ainda não há resultado do 2AFM.
              </p>
            </div>
          )}
        </div>
      </fieldset>
    </section>
  );
}
function Review({ attempt: a, send }: { attempt: Attempt; send: Send }) {
  const target = { id: a.id, revision: a.revision };
  const result = a.result;
  const released = a.status === "RELEASED";
  return (
    <article className={s.record}>
      <div className={s.between}>
        <h2>Detalhes da aplicação</h2>
        <span className={s.code}>
          {statusLabels[a.status] + (a.expired ? " · Prazo encerrado" : "")}
        </span>
      </div>
      <p>
        {a.variant === "R" ? "Reposição" : "Aplicação inicial"} · {a.count} de{" "}
        {a.total} questões respondidas · prazo até{" "}
        {new Date(a.deadline).toLocaleString("pt-BR", {
          timeZone: "America/Fortaleza",
        })}
      </p>
      {a.correct !== null && (
        <p>
          <b>Total de acertos</b> · {a.correct} de {a.total}
        </p>
      )}
      {!result && (
        <div className={s.guide}>
          <h3>Resultado do 2AFM</h3>
          <p>
            {a.correct !== null
              ? "Revise as sondagens abaixo para obter o diagnóstico de fluência."
              : "O diagnóstico fica disponível após a entrega e a revisão das sondagens."}
          </p>
        </div>
      )}
      {result && (
        <div className={styles.result}>
          <h3>Resultado do 2AFM</h3>
          <p>Diagnóstico experimental · {result.summary}</p>
          <p>
            {result.p.correct} acertos em {result.p.n} respostas independentes
          </p>
          <dl className={styles.dimensions}>
            {["Precisão", "Eficiência", "Flexibilidade"].map((label, i) => {
              const metric = [result.p, result.e, result.f][i];
              return (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    {metric.level
                      ? metric.level + " — " + levelNames[metric.level]
                      : metric.pending}
                  </dd>
                </div>
              );
            })}
          </dl>
          {a.review && (
            <p>
              <b>Próximo passo</b> · {a.review.next}
            </p>
          )}
        </div>
      )}
      {!!a.entries.length && (
        <details className={s.observe}>
          <summary>Conferir respostas e sondagens</summary>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const d = new FormData(e.currentTarget);
              const values = (key: string) =>
                d.getAll(key).map((v) => Number(v) || null);
              void send({
                ...target,
                kind: "review",
                review: {
                  efficiency: values("efficiency"),
                  flexibility: values("flexibility"),
                  confirmed: d.has("confirmed"),
                  next: d.get("next"),
                },
              });
            }}
          >
            <RatingGuide />
            {a.entries.map((entry, i) => {
              const q = a.items[i],
                probe = entry.probe;
              const index = a.items.slice(0, i).filter((t) => t.family).length;
              return (
                <div className={s.record} key={q.id}>
                  <small>
                    {q.id} · {q.code} · {q.family || "Resposta objetiva"}
                  </small>
                  <h3>{q.prompt}</h3>
                  <Visual visual={q.visual} />
                  <p>
                    Resposta ·{" "}
                    {entry.choice === null
                      ? "Em branco"
                      : q.options[entry.choice]}{" "}
                    · Gabarito · {q.options[q.correct]}
                    {entry.read ? " · Leitura ativada" : ""}
                    {entry.aid ? " · Pista prévia, fora da precisão" : ""}
                  </p>
                  {probe && (
                    <>
                      <p>
                        Primeiro caminho · {probe.first ?? "Não informado"}{" "}
                        {probe.work}
                      </p>
                      <p>
                        Outro caminho · {probe.second ?? "Não informado"}{" "}
                        {probe.otherWork}
                      </p>
                      <div className={s.row}>
                        {(["efficiency", "flexibility"] as const).map((k) => (
                          <label key={k}>
                            {k === "efficiency"
                              ? "Eficiência"
                              : "Flexibilidade"}{" "}
                            · {q.id}
                            <select
                              disabled={released}
                              name={k}
                              defaultValue={a.review?.[k][index] ?? ""}
                            >
                              <option value="">Não observada</option>
                              {levelNames.slice(1).map((v, j) => (
                                <option key={v} value={j + 1}>
                                  {j + 1} · {v}
                                </option>
                              ))}
                            </select>
                          </label>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
            {!released && (
              <>
                <label className={s.check}>
                  <input
                    type="checkbox"
                    name="confirmed"
                    defaultChecked={a.review?.confirmed}
                  />
                  Verifiquei a compreensão em outra oportunidade.
                </label>
                <div className={s.row}>
                  <label>
                    Próximo passo
                    <select
                      name="next"
                      aria-label="Próximo passo"
                      defaultValue={a.review?.next ?? ""}
                      required
                    >
                      <option value="">Escolher intervenção</option>
                      {directions.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                  <button className={s.primary}>Salvar revisão</button>
                </div>
              </>
            )}
          </form>
        </details>
      )}
      {a.status === "REVIEWED" && (
        <div className={s.row}>
          <button
            className={s.primary}
            onClick={() => send({ ...target, kind: "release" })}
          >
            Liberar orientação ao aluno
          </button>
        </div>
      )}
      {!released && a.variant === "A" && (
        <details className={s.guide}>
          <summary>Organizar reposição</summary>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const d = new FormData(e.currentTarget);
              void send({
                ...target,
                kind: "replace",
                reason: d.get("reason"),
                days: Number(d.get("days")),
              });
            }}
          >
            <div className={s.row}>
              <label>
                Motivo
                <select name="reason" required defaultValue="">
                  <option value="">Selecione</option>
                  {reasons.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <Days />
            </div>
            <label className={s.check}>
              <input type="checkbox" required />
              Encerrar a tentativa anterior e manter apenas a reposição válida.
            </label>
            <div className={s.row}>
              <button>Abrir reposição</button>
            </div>
          </form>
        </details>
      )}
    </article>
  );
}
