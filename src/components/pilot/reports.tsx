"use client";
import { Visual } from "./visual";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type {
  ClassReport,
  Report,
  Options,
  StudentReport,
} from "@/lib/pilot/report-server";
import {
  day,
  dimensions,
  titles,
  level,
  percent,
  priority,
  simulate,
  comparable,
  topics,
  outcomes,
  minimum,
  type Result,
} from "@/lib/pilot/report";
import { directions } from "@/lib/pilot/exam";
import { defaults, ordered, formVersion } from "@/lib/pilot/analysis";
import s from "./reports.module.css";

type Data = Record<string, unknown>;
type Save = (data: Data) => Promise<boolean>;
type Aggregate = Extract<Report, { kind: "aggregate" }>;
const fields = (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  return Object.fromEntries(new FormData(event.currentTarget));
};
async function post(body: Data, signal?: AbortSignal) {
  const response = await fetch("/api/pilot/report", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
    cache: "no-store",
  });
  if (!response.ok) throw Error((await response.json()).error);
  return response;
}
const message = (e: unknown) =>
  e instanceof Error ? e.message : "Não foi possível carregar os dados.";
export function Reports({ options, role }: { options: Options; role: string }) {
  const params = useSearchParams();
  const network = role === "SECRETARIAT",
    teacher = role === "TEACHER";
  const [group, select] = useState(
    (
      options.classes.find((c) => c.id === params.get("turma")) ??
      options.classes.find((c) => c.name.endsWith(" B")) ??
      options.classes[0]
    )?.id,
  );
  const [year, setYear] = useState(options.years[0]);
  const [grade, setGrade] = useState(2);
  const [term, choose] = useState(
    Number(params.get("bimestre")?.match(/^[1-4]$/)?.[0] ?? 1),
  );
  const query = JSON.stringify(
    network
      ? { kind: "network", year, grade, term }
      : { kind: "class", classId: group, term },
  );
  const matrix =
    "/" +
    (teacher ? "professor" : "coordenacao") +
    "/matriz-curricular?turma=" +
    group +
    "&bimestre=" +
    term;
  if (!year) return <p>Nenhuma turma autorizada para este piloto.</p>;
  return (
    <div className={s.root}>
      <header className={s.line}>
        <div>
          <small>PILOTO LOCAL · DADOS FICTÍCIOS</small>
          <div className={s.title}>
            {teacher && (
              <Link
                className={s.back}
                href={matrix}
                aria-label="Voltar à matriz curricular"
              >
                <Icon name="arrow" size={20} />
              </Link>
            )}
            <h1>
              {teacher
                ? "Diagnóstico de fluência"
                : network
                  ? "Fluência na rede"
                  : "Fluência por turma"}
            </h1>
          </div>
          <p>
            {teacher
              ? "Da prova bimestral ao próximo passo em sala."
              : "Indicadores agregados das avaliações revisadas."}{" "}
            Critérios experimentais do 2AFM.
          </p>
        </div>
        {!network && (
          <Link href={teacher ? matrix + "&aba=avaliacoes" : matrix}>
            {teacher ? "Abrir avaliações" : "Abrir matriz"} →
          </Link>
        )}
      </header>
      <div className={s.controls}>
        {network ? (
          <>
            <label>
              Ano letivo
              <select value={year} onChange={(e) => setYear(+e.target.value)}>
                {options.years.map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </label>
            <label>
              Série
              <select value={grade} onChange={(e) => setGrade(+e.target.value)}>
                <option value={2}>2º ano</option>
                <option value={5}>5º ano</option>
              </select>
            </label>
          </>
        ) : (
          <label>
            Turma
            <select value={group} onChange={(e) => select(e.target.value)}>
              {options.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.academicYear}
                </option>
              ))}
            </select>
          </label>
        )}
        <div>
          Bimestre
          <div className={s.segment}>
            {[1, 2, 3, 4].map((t) => (
              <button
                key={t}
                aria-pressed={term === t}
                onClick={() => choose(t)}
              >
                {t}º
              </button>
            ))}
          </div>
        </div>
      </div>
      <Panel key={query} query={query} />
    </div>
  );
}
function Panel({ query }: { query: string }) {
  const [report, show] = useState<Report>();
  const [error, fail] = useState("");
  const [notice, tell] = useState("");
  const [busy, wait] = useState(false);
  const [selected, pick] = useState("");
  const [tick, refresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    post({ ...JSON.parse(query), format: "view" }, controller.signal)
      .then((r) => r.json())
      .then((r) => {
        if (!controller.signal.aborted) show(r);
      })
      .catch((e) => {
        if (!controller.signal.aborted) fail(message(e));
      });
    return () => controller.abort();
  }, [query, tick]);
  const current =
    report?.kind === "class"
      ? report.rows.find((r) => r.studentId === selected)
      : null;
  async function act(data: Data, format?: string) {
    wait(true);
    fail("");
    tell("");
    try {
      if (format) {
        const response = await post({
          ...JSON.parse(query),
          format,
          studentId: current?.studentId,
        });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(await response.blob());
        a.download =
          "fluencia-" +
          report?.year +
          "-b" +
          report?.term +
          (current ? "-individual" : "") +
          "." +
          format;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      } else {
        await post(data);
        tell("Registro salvo.");
        show(undefined);
        refresh((n) => n + 1);
      }
      return true;
    } catch (e) {
      fail(message(e));
      return false;
    } finally {
      wait(false);
    }
  }
  return (
    <>
      {error && (
        <p role="alert">
          {error}{" "}
          <button
            onClick={() => {
              fail("");
              show(undefined);
              refresh((n) => n + 1);
            }}
          >
            Atualizar
          </button>
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      {!report ? (
        !error && <p role="status">Consultando revisões e evidências…</p>
      ) : (
        <>
          <div className={s.line}>
            <strong>
              {current ? (
                <button
                  onClick={() => {
                    pick("");
                    tell("");
                  }}
                >
                  ← Voltar à turma
                </button>
              ) : report.kind === "class" ? (
                report.name
              ) : (
                report.grade + "º ano"
              )}{" "}
              · {report.term}º bimestre · {report.version ?? "Sem aplicação"}
            </strong>
            <div className={s.actions}>
              <button disabled={busy} onClick={() => act({}, "csv")}>
                CSV{current ? " individual" : ""}
              </button>
              <button disabled={busy} onClick={() => act({}, "pdf")}>
                PDF{current ? " individual" : ""}
              </button>
            </div>
          </div>
          {report.kind === "aggregate" ? (
            <Aggregates report={report} save={act} busy={busy} />
          ) : current ? (
            <Individual report={report} row={current} save={act} busy={busy} />
          ) : (
            <Classroom
              report={report}
              open={(id) => {
                pick(id);
                tell("");
                window.scrollTo(0, 0);
              }}
            />
          )}
        </>
      )}
    </>
  );
}
function Levels({ result }: { result: Result | null }) {
  return (
    <div className={s.levels}>
      {dimensions.map((k) => (
        <span
          key={k}
          data-level={result?.[k].level}
          title={
            titles[k] +
            " · " +
            (result?.[k].pending || level(result?.[k].level ?? null))
          }
        >
          {titles[k][0]} {result?.[k].level ?? "–"}
        </span>
      ))}
    </div>
  );
}
function Classroom({
  report,
  open,
}: {
  report: ClassReport;
  open: (id: string) => void;
}) {
  const [view, tab] = useState("Estudantes");
  const [search, find] = useState("");
  const [filter, setFilter] = useState("Todas as situações");
  const [skill, focus] = useState("");
  const { rows } = report;
  const reviewed = rows.filter((r) => r.result);
  const delivered = rows.filter((r) => r.submitted);
  const partial = (r: StudentReport) =>
    r.result && dimensions.some((k) => !r.result![k].level);
  const filters: Record<string, (r: StudentReport) => unknown> = {
    "Todas as situações": () => true,
    "Sem entrega": (r) => !r.submitted,
    "Aguardando revisão": (r) => r.submitted && !r.result,
    "Perfil parcial": partial,
    "Nível 1 ou 2": (r) =>
      r.result && dimensions.some((k) => (r.result![k].level ?? 5) < 3),
    "Ação em aberto": (r) => r.followUps.some((f) => !f.outcome),
  };
  const filtered = rows.filter(
    (r) =>
      r.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      filters[filter](r) &&
      (!skill ||
        r.items.some(
          (q, i) =>
            q.code === skill &&
            !r.entries[i].aid &&
            r.entries[i].choice !== null &&
            r.entries[i].choice !== q.correct,
        )),
  );
  return (
    <>
      <div className={s.cards}>
        {[
          ["Entregas", delivered.length, rows.length, "matrículas ativas"],
          ["Revisões", reviewed.length, delivered.length, "provas entregues"],
          [
            "Perfis completos",
            reviewed.filter((r) => !partial(r)).length,
            reviewed.length,
            "provas revisadas",
          ],
        ].map(([title, n, total, hint]) => (
          <section key={title}>
            <b>{title}</b>
            <h2>
              {n} <span>de {total}</span>
            </h2>
            <progress
              max={Number(total) || 1}
              value={Number(n)}
              aria-label={String(title)}
            />
            <p>
              {percent(+n, +total)} · {hint}
            </p>
          </section>
        ))}
      </div>
      <div className={s.segment}>
        {["Estudantes", "Habilidades", "Simular cortes"].map((v) => (
          <button key={v} aria-pressed={v === view} onClick={() => tab(v)}>
            {v}
          </button>
        ))}
      </div>
      {view === "Simular cortes" ? (
        <Simulator report={report} />
      ) : view === "Habilidades" ? (
        <section>
          <h2>Habilidades da prova</h2>
          <p>
            Acertos entre respostas independentes revisadas. Clique para
            investigar os erros, sem incluir omissões e pistas.
          </p>
          {!report.skills.length && (
            <p>Publique a prova para consultar as habilidades.</p>
          )}
          {report.skills.map((sk) => (
            <article key={sk.code}>
              <div className={s.line}>
                <strong>
                  {sk.code} · {percent(sk.hits, sk.n)}
                </strong>
                <button
                  disabled={sk.n === sk.hits}
                  onClick={() => {
                    focus(sk.code);
                    tab("Estudantes");
                    find("");
                    setFilter("Todas as situações");
                  }}
                >
                  Investigar erros →
                </button>
              </div>
              <p>
                {sk.hits} acertos em {sk.n} respostas · {sk.excluded} excluídas
              </p>
              {sk.sources.map((c, i) => (
                <p key={i}>
                  {c.topic} · {c.ref} ·{" "}
                  {c.taught ? "Trabalhada" : "Sem confirmação de aula"}
                </p>
              ))}
            </article>
          ))}
        </section>
      ) : (
        <section>
          <div className={s.line}>
            <h2>Estudantes · {filtered.length}</h2>
            <div className={s.actions}>
              <input
                aria-label="Buscar estudante"
                placeholder="Buscar por nome"
                value={search}
                onChange={(e) => find(e.target.value)}
              />
              <select
                aria-label="Filtrar situação"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                {Object.keys(filters).map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </div>
          </div>
          <p>
            P · Precisão &nbsp; E · Eficiência &nbsp; F · Flexibilidade &nbsp; —
            Sem nível. Abra as evidências antes de planejar o apoio.
          </p>
          {skill && (
            <button onClick={() => focus("")}>Erros em {skill} ×</button>
          )}
          {!filtered.length && <p>Nenhum estudante neste recorte.</p>}
          {filtered.map((r) => (
            <button
              key={r.studentId}
              className={s.person}
              onClick={() => open(r.studentId)}
            >
              <span>
                <strong>{r.name}</strong>
                <span>
                  {r.status}
                  {r.variant === "R" ? " · Reposição" : ""}
                </span>
              </span>
              <Levels result={r.result} />
              <span>
                {r.result
                  ? priority(r.result)
                  : r.submitted
                    ? "Revisar prova"
                    : "Sem entrega"}
                {r.followUps.some((f) => !f.outcome) && (
                  <span>Ação em aberto</span>
                )}
              </span>
              <b>→</b>
            </button>
          ))}
        </section>
      )}
    </>
  );
}
function Simulator({ report }: { report: ClassReport }) {
  const [cuts, change] = useState(defaults);
  if (report.version && report.version !== formVersion)
    return (
      <section>
        Versão de prova arquivada. O simulador compara apenas a versão atual.
      </section>
    );
  const labels = {
    attention: "Atenção ≤",
    developing: "Nível 2 ≥",
    consolidated: "Nível 3 ≥",
    advanced: "Nível 4 >",
  };
  const valid = ordered(cuts) && Object.values(cuts).every(Number.isInteger);
  const rows = valid
    ? report.rows.flatMap((r) => {
        if (!r.result || !r.review) return [];
        const after = simulate(
          report.grade,
          r.items,
          r.entries,
          r.review,
          cuts,
        );
        return [
          { studentId: r.studentId, name: r.name, before: r.result, after },
        ];
      })
    : [];
  const changes = rows.filter((r) => !comparable(r.before, r.after));
  return (
    <section>
      <h2>Simulação da turma</h2>
      <p>
        Compare os níveis, pendências e alertas das provas revisadas. A
        simulação é temporária e não altera o histórico. Atenção é um alerta
        dentro do nível 1.
      </p>
      <div className={s.actions}>
        {(Object.keys(cuts) as (keyof typeof cuts)[]).map((k) => (
          <label key={k}>
            {labels[k]} (%)
            <input
              type="number"
              min={0}
              max={99}
              value={Number.isNaN(cuts[k]) ? "" : cuts[k]}
              onChange={(e) => change({ ...cuts, [k]: e.target.valueAsNumber })}
            />
          </label>
        ))}
        <button onClick={() => change(defaults)}>Restaurar cortes</button>
      </div>
      {!valid ? (
        <p role="alert">Use inteiros crescentes de 0 a 99.</p>
      ) : !rows.length ? (
        <p>Sem provas revisadas para simular.</p>
      ) : (
        <>
          <h3 aria-live="polite">
            {changes.length} de {rows.length} perfis mudariam
          </h3>
          {changes.map((r) => (
            <article key={r.studentId}>
              <strong>{r.name}</strong>
              {dimensions.map((k) => {
                const describe = (v: Result) =>
                  v[k].pending ||
                  level(v[k].level) + (v[k].attention ? " · Atenção" : "");
                return (
                  describe(r.before) !== describe(r.after) && (
                    <p key={k}>
                      {titles[k]} · {describe(r.before)} → {describe(r.after)}
                    </p>
                  )
                );
              })}
            </article>
          ))}
        </>
      )}
    </section>
  );
}
type Mutable = { busy: boolean; save: Save };
function Individual({
  report,
  row,
  save,
  busy,
}: { report: ClassReport; row: StudentReport } & Mutable) {
  const r = row.result;
  return (
    <>
      <section>
        <div className={s.line}>
          <h2>{row.name}</h2>
          <strong>
            {row.status} {row.variant === "R" ? "· Reposição" : ""}
          </strong>
        </div>
        {!r ? (
          <p>
            Sem perfil revisado neste bimestre. A prática não gera uma etiqueta
            de prova.
          </p>
        ) : (
          <>
            <h3>{r.summary}</h3>
            <div className={s.cards}>
              {dimensions.map((k) => (
                <article key={k}>
                  <b>{titles[k]}</b>
                  <h3>{level(r[k].level)}</h3>
                  {k === "p" ? (
                    <p>
                      {r.p.correct}/{r.p.n} acertos (
                      {percent(r.p.correct, r.p.n)}) · {r.p.n} de {r.p.total}{" "}
                      respostas independentes
                    </p>
                  ) : (
                    <p>
                      {r[k].n}/4 observações · {r[k].d2} com nota ≥ 2, {r[k].d3}{" "}
                      com nota ≥ 3 e {r[k].d4} com nota 4.
                    </p>
                  )}
                  <strong>
                    {r[k].pending || (r[k].attention ? "Atenção" : "")}
                  </strong>
                </article>
              ))}
            </div>
            <p>Prioridade sugerida · {priority(r)}</p>
            <b>Orientação docente · {row.review?.next}</b>
            <details>
              <summary>Conferir o cálculo e as revisões</summary>
              <p>
                A precisão usa acertos independentes. Nas sondagens, eficiência
                considera o processo e flexibilidade considera a adaptação da
                estratégia. Observe também cobertura, omissões e confirmação de
                compreensão.
              </p>
              {!row.revisions.length && (
                <p>Sem revisão versionada para reproduzir.</p>
              )}
              {row.revisions.map((v) => {
                const same =
                  v.version === formVersion &&
                  comparable(
                    v.result,
                    simulate(
                      report.grade,
                      row.items,
                      row.entries,
                      v.review,
                      v.cuts,
                    ),
                  );
                return (
                  <article key={v.revision}>
                    <strong>
                      Revisão {v.revision} · {day(v.when)} · {v.version} ·{" "}
                      {v.version !== formVersion
                        ? "Versão arquivada"
                        : same
                          ? "Níveis reproduzidos"
                          : "Rever divergência"}
                    </strong>
                    <p>
                      Atenção ≤ {v.cuts.attention}% · N2 ≥ {v.cuts.developing}%
                      · N3 ≥ {v.cuts.consolidated}% · N4 &gt; {v.cuts.advanced}%
                    </p>
                    <p>
                      Eficiência{" "}
                      {v.review.efficiency.map((x) => x ?? "–").join(" / ")} ·
                      Flexibilidade{" "}
                      {v.review.flexibility.map((x) => x ?? "–").join(" / ")} ·
                      Compreensão{" "}
                      {v.review.confirmed ? "confirmada" : "a confirmar"}
                    </p>
                    <Levels result={v.result} />
                    <p>{v.review.next}</p>
                  </article>
                );
              })}
            </details>
            <details>
              <summary>
                Respostas e sondagens · {row.entries.length} itens
              </summary>
              {row.items.map((q, i) => {
                const entry = row.entries[i];
                const idx = row.items
                  .slice(0, i)
                  .filter((item) => item.family).length;
                return (
                  <article key={q.id}>
                    <b>
                      {q.id} · {q.code} · {q.prompt}
                    </b>
                    {q.visual && <Visual visual={q.visual} />}
                    <p>
                      Resposta ·{" "}
                      {entry.choice === null
                        ? "Em branco"
                        : q.options[entry.choice]}{" "}
                      &nbsp; Gabarito · {q.options[q.correct]}{" "}
                      {entry.aid ? " · Pista prévia, excluída" : ""}{" "}
                      {entry.read ? " · Leitura" : ""}
                    </p>
                    {entry.probe && (
                      <>
                        <p>
                          Estratégias ·{" "}
                          {[
                            entry.probe.first,
                            entry.probe.work,
                            entry.probe.second,
                            entry.probe.otherWork,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "Sem relato"}
                        </p>
                        <p>
                          {q.family} · Eficiência{" "}
                          {row.review?.efficiency[idx] ?? "–"} · Flexibilidade{" "}
                          {row.review?.flexibility[idx] ?? "–"}
                        </p>
                      </>
                    )}
                    {report.skills
                      .find((sk) => sk.code === q.code)
                      ?.sources.map((c, j) => (
                        <p key={j}>
                          {c.ref} · {c.topic}
                        </p>
                      ))}
                  </article>
                );
              })}
            </details>
          </>
        )}
        <details>
          <summary>
            Prática formativa · {row.practice.length} registros fora da prova
          </summary>
          {row.practice.map((p, i) => (
            <p key={i}>
              {day(p.when)} · {p.code} · {p.origin} ·{" "}
              {p.correct === null
                ? "Observação"
                : p.correct
                  ? "Acerto"
                  : "Erro"}{" "}
              {p.assisted ? "com apoio" : ""} · Tentativas {p.attempts}
            </p>
          ))}
        </details>
        <details>
          <summary>Histórico de avaliações revisadas · {report.year}</summary>
          {!row.history.length && <p>Ainda sem revisões.</p>}
          {row.history.map((h) => (
            <article key={h.term} className={s.line}>
              <b>
                {h.term}º bimestre · {h.version}
              </b>
              <Levels result={h.result} />
              <span>{h.result.summary}</span>
            </article>
          ))}
          <p>
            Cada bimestre pode trabalhar habilidades diferentes. Compare as
            evidências antes de interpretar a mudança dos níveis.
          </p>
        </details>
      </section>
      {r && (
        <section>
          <h2>Acompanhamento pedagógico</h2>
          <form
            className={s.actions}
            onSubmit={(e) =>
              save({
                ...fields(e),
                kind: "plan",
                attemptId: row.id,
                revision: row.revision,
                id: crypto.randomUUID(),
              })
            }
          >
            <label>
              Dimensão
              <select
                name="dimension"
                defaultValue={dimensions.find(
                  (k) => !r[k].level || (r[k].level ?? 5) < 3,
                )}
              >
                {dimensions.map((k) => (
                  <option key={k} value={k}>
                    {titles[k]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Ação
              <select name="action" defaultValue={row.review?.next}>
                {directions.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              Reavaliar em
              <input type="date" name="due" required />
            </label>
            <button disabled={busy} className={s.primary}>
              Registrar ação
            </button>
          </form>
          {row.followUps.map((f) => (
            <article key={f.id}>
              <b>
                {titles[f.dimension as keyof typeof titles]} · {f.action}
              </b>
              <p>
                Reavaliar em {day(f.due)} · Versão da tentativa {f.revision}
              </p>
              {f.outcome ? (
                <strong>Resultado · {f.outcome}</strong>
              ) : (
                <form
                  className={s.actions}
                  onSubmit={(e) =>
                    save({
                      ...fields(e),
                      kind: "close",
                      id: f.id,
                      attemptId: row.id,
                    })
                  }
                >
                  <label>
                    Resultado
                    <select
                      required
                      aria-label="Resultado"
                      name="outcome"
                      defaultValue=""
                    >
                      <option disabled value="">
                        Escolha uma observação
                      </option>
                      {outcomes.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                  <button disabled={busy}>Concluir ação</button>
                </form>
              )}
            </article>
          ))}
        </section>
      )}
    </>
  );
}
function Aggregates({ report, busy, save }: { report: Aggregate } & Mutable) {
  return (
    <>
      <section>
        <h2>Níveis consolidado e avançado</h2>
        <p>
          Percentual nos níveis 3 e 4 entre os estudantes com nível atribuído
          por dimensão, em turmas com pelo menos {minimum} revisões. Cada lado
          da comparação precisa ter {minimum} pessoas. Sem base suficiente, o
          indicador fica protegido.
        </p>
        {report.rows.map((row, i) => (
          <article key={i}>
            <h3>{row.name}</h3>
            <div className={s.cards}>
              {dimensions.map((k) => {
                const value = row.rates?.[k];
                return (
                  <article key={k}>
                    <b>{titles[k]}</b>
                    <h2>{value == null ? "Protegido" : value + "%"}</h2>
                    {value != null && (
                      <progress
                        max={100}
                        value={value}
                        aria-label={titles[k]}
                      />
                    )}
                  </article>
                );
              })}
            </div>
          </article>
        ))}
      </section>
      {report.network && (
        <section>
          <h2>Decisões do ensaio</h2>
          <p>
            Últimos 60 registros da conta da Secretaria, em todos os períodos.
            Use apenas dados fictícios. As decisões não alteram as regras do
            sistema.
          </p>
          <details>
            <summary>Registrar decisão</summary>
            <form
              className={s.form}
              onSubmit={(e) => {
                const data = fields(e);
                return save({
                  ...data,
                  effective: data.effective || null,
                  id: crypto.randomUUID(),
                  kind: "decision",
                });
              }}
            >
              <label>
                Tema
                <select name="topic">
                  {topics.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                Situação
                <select name="state">
                  <option>Em análise</option>
                  <option>Acordo de ensaio</option>
                  <option>Rever</option>
                </select>
              </label>
              <label>
                Equipe responsável
                <input name="owner" required minLength={2} maxLength={90} />
              </label>
              <label>
                Versão
                <input
                  name="version"
                  defaultValue={report.version}
                  required
                  minLength={2}
                  maxLength={90}
                />
              </label>
              <label>
                Decisão ou pendência
                <textarea
                  name="resolution"
                  required
                  minLength={5}
                  maxLength={360}
                />
              </label>
              <label>
                Critério de aceite
                <textarea
                  name="criterion"
                  required
                  minLength={5}
                  maxLength={360}
                />
              </label>
              <label>
                Vigência proposta (opcional)
                <input name="effective" type="date" />
              </label>
              <label>
                Rever em
                <input name="revisit" type="date" required />
              </label>
              <button disabled={busy} className={s.primary}>
                Salvar decisão
              </button>
            </form>
          </details>
          {!report.decisions.length && <p>Nenhuma decisão registrada.</p>}
          {report.decisions.map((d) => (
            <article key={d.id}>
              <strong>
                {d.topic} · {d.state} · {day(d.createdAt)}
              </strong>
              <p>{d.resolution}</p>
              <p>Critério · {d.criterion}</p>
              <p>
                {d.owner} · {d.version} · Vigência{" "}
                {d.effective ? day(d.effective) : "a definir"} · Revisão{" "}
                {day(d.revisit)}
              </p>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
