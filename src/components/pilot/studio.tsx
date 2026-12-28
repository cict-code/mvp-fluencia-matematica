import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { StaffGroup } from "@/lib/pilot/exam-server";
import {
  directions,
  reasons,
  statusLabels,
  supportLabels,
} from "@/lib/pilot/exam";
import { levelNames } from "@/lib/pilot/analysis";
import { RatingGuide } from "./lab";
import { Visual } from "./visual";
import s from "./pilot.module.css";
type Attempt = StaffGroup["exams"][number]["attempts"][number];
type Send = (cmd: Record<string, unknown>) => Promise<void>;
type Props = {
  term: number;
  choose: (t: number) => void;
  group: StaffGroup;
  grade: number;
  teacher: boolean;
  year: number;
  periods: { term: number; start: string; end: string }[];
  items: {
    code: string;
    term: number;
    sourceId: string;
    page: number;
    month: number;
    id: string;
  }[];
  coverage: { placementId: string; state: string }[];
};
export function Studio({
  term,
  choose,
  group,
  grade,
  teacher,
  year,
  periods,
  items,
  coverage,
}: Props) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [message, say] = useState("");
  const forms = group.previews[term - 1];
  const exam = group.exams.find((e) => e.term === term);
  const period = periods.find((p) => p.term === term);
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
        toast.success("Salvo no piloto local.");
        router.refresh();
      } catch {
        say("Envio sem confirmação. Atualize a página para verificar.");
      }
    });
  };
  return (
    <div className={s.lab}>
      <fieldset className={s.studio} disabled={busy}>
        {message && <p role="alert">{message}</p>}
        {!teacher ? (
          <div className={s.box}>
            <div className={s.pad}>
              <h2>Apoios de acesso</h2>
              <p>
                Escolha os recursos necessários para cada estudante. Os
                controles de leitura e apresentação ficam disponíveis para
                todos.
              </p>
            </div>
            {group.roster.map((student) => (
              <form
                className={s.record}
                key={student.id}
                onSubmit={(e) => {
                  e.preventDefault();
                  const d = new FormData(e.currentTarget);
                  void send({
                    kind: "access",
                    classId: group.id,
                    studentId: student.id,
                    validUntil: d.get("validUntil"),
                    supports: d.getAll("supports"),
                  });
                }}
              >
                <h3>{student.name}</h3>
                <div className={s.grid}>
                  {Object.entries(supportLabels).map(([key, label]) => (
                    <label key={key} className={s.check}>
                      <input
                        type="checkbox"
                        name="supports"
                        defaultChecked={student.supports.includes(key)}
                        value={key}
                      />
                      {label}
                    </label>
                  ))}
                </div>
                <div className={s.row}>
                  <label>
                    Revisar até
                    <input
                      type="date"
                      required
                      name="validUntil"
                      defaultValue={student.validUntil || year + "-12-31"}
                    />
                  </label>
                  <button className={s.primary}>Salvar apoios</button>
                </div>
              </form>
            ))}
          </div>
        ) : (
          <>
            <div className={s.periods}>
              {[1, 2, 3, 4].map((t) => (
                <button
                  key={t}
                  aria-pressed={term === t}
                  onClick={() => {
                    choose(t);
                    say("");
                  }}
                >
                  <b>{t}º bimestre</b>
                  <span>
                    {group.exams.some((e) => e.term === t)
                      ? "Publicada"
                      : "Preparar"}
                  </span>
                </button>
              ))}
            </div>
            <div className={s.box} key={term}>
              <div className={s.pad}>
                <span className={s.kicker}>
                  Aplicação experimental · {grade}º ano
                </span>
                <h2>Avaliação do {term}º bimestre</h2>
                <p>
                  {grade === 2 ? 10 : 12} questões · 2 blocos · 4 sondagens ·{" "}
                  {group.roster.length} estudante(s)
                </p>
                {period && (
                  <small>
                    Período letivo de{" "}
                    {period.start.split("-").reverse().join("/")} a{" "}
                    {period.end.split("-").reverse().join("/")}
                  </small>
                )}
                {forms && (
                  <details className={s.guide}>
                    <summary>Conferir itens, gabaritos e cobertura</summary>
                    {(["A", "R"] as const).map((v) => (
                      <details className={s.guide} key={v}>
                        <summary>
                          {v === "A" ? "Aplicação inicial" : "Reposição"} ·{" "}
                          {forms[v].length} questões
                        </summary>
                        {forms[v].map((q) => {
                          const candidates = items.filter(
                            (i) => i.term === term && i.code === q.code,
                          );
                          const taught = candidates.some((i) =>
                            coverage.some(
                              (c) =>
                                c.placementId === i.id && c.state === "TAUGHT",
                            ),
                          );
                          return (
                            <article className={s.record} key={q.id}>
                              <b>
                                {q.id} · {q.code} ·{" "}
                                {q.family
                                  ? "Sondagem de " + q.family
                                  : "Questão objetiva"}
                              </b>
                              <small>
                                {candidates
                                  .map(
                                    (i) =>
                                      i.sourceId +
                                      " p. " +
                                      i.page +
                                      " · " +
                                      i.month +
                                      "º mês",
                                  )
                                  .join(" / ")}{" "}
                                ·{" "}
                                {taught
                                  ? "Há registro de trabalho"
                                  : "Sem registro de trabalho"}
                              </small>
                              <p>{q.prompt}</p>
                              <Visual visual={q.visual} />
                              <p>{q.options.join(" · ")}</p>
                              <b>Gabarito · {q.options[q.correct]}</b>
                            </article>
                          );
                        })}
                      </details>
                    ))}
                  </details>
                )}
              </div>
              {!exam ? (
                <form
                  className={s.record}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const d = new FormData(e.currentTarget);
                    void send({
                      kind: "publish",
                      term,
                      classId: group.id,
                      days: Number(d.get("days")),
                      checked: d.has("checked"),
                    });
                  }}
                >
                  <h3>Conferência antes da aplicação</h3>
                  <p>
                    A publicação abre a janela agora e fixa os participantes e
                    as questões. No piloto, o professor pode ensaiar fora das
                    datas do calendário.
                  </p>
                  <details className={s.guide}>
                    <summary>Habilidades avaliadas e apoios</summary>
                    <p>
                      {[...new Set(forms.A.map((i) => i.code))].join(" · ")}
                    </p>
                    {group.roster.map((st) => (
                      <p key={st.id}>
                        {st.name} · {plan(st)}
                      </p>
                    ))}
                  </details>
                  <label className={s.check}>
                    <input name="checked" required type="checkbox" />
                    Conferi os objetivos trabalhados, os participantes e os
                    apoios.
                  </label>
                  <div className={s.row}>
                    <Days />
                    <button
                      disabled={!group.roster.length || !period}
                      className={s.primary}
                    >
                      Publicar avaliação
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  {exam.attempts.map((a) => (
                    <Review
                      key={a.id + a.revision}
                      attempt={a}
                      student={group.roster.find(
                        (st) => st.id === a.studentId,
                      )!}
                      send={send}
                    />
                  ))}
                </>
              )}
            </div>
          </>
        )}
      </fieldset>
    </div>
  );
}
type Student = StaffGroup["roster"][number];
function plan(st: Student) {
  return st.supports.length
    ? st.supports
        .map((v) => supportLabels[v as keyof typeof supportLabels])
        .join(", ") +
        " · validade " +
        st.validUntil
    : "Recursos universais";
}
function Days() {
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
function Review({
  attempt: a,
  student,
  send,
}: {
  attempt: Attempt;
  student: Student;
  send: Send;
}) {
  const target = { id: a.id, revision: a.revision };
  const result = a.result;
  const released = a.status === "RELEASED";
  return (
    <article className={s.record}>
      <div className={s.between}>
        <h3>{student.name}</h3>
        <span className={s.code}>{statusLabels[a.status]}</span>
      </div>
      <p>
        {a.variant === "R" ? "Reposição" : "Aplicação inicial"} · {a.count}{" "}
        respostas · prazo até{" "}
        {new Date(a.deadline).toLocaleString("pt-BR", {
          timeZone: "America/Fortaleza",
        })}
      </p>
      <small>{plan(student)}</small>
      {result && (
        <div className={s.guide}>
          <h3>2AFM experimental · {result.summary}</h3>
          <p>
            {result.p.correct} acertos em {result.p.n} respostas independentes
          </p>
          {["Precisão", "Eficiência", "Flexibilidade"].map((label, i) => {
            const metric = [result.p, result.e, result.f][i];
            return (
              <p key={label}>
                <b>{label}</b> ·{" "}
                {metric.level
                  ? metric.level + " — " + levelNames[metric.level]
                  : metric.pending}
              </p>
            );
          })}
          <p>{a.review?.next}</p>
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
