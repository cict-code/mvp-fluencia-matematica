"use client";
import { useEffect, useId, useState, useRef, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Icon } from "@/components/icons";
import { ModalLayer } from "@/components/modal-layer";
import type { PilotData } from "@/lib/pilot/server";
import { chapters, matchesChapter } from "@/lib/pilot/chapters";
import { strategies } from "@/lib/pilot/analysis";
import { PlanningHelp } from "./planning-help";
import { Studio } from "./studio";
import type { StaffGroup } from "@/lib/pilot/exam-server";
import { Lab, RatingGuide } from "./lab";
import s from "./pilot.module.css";

type Group = PilotData["classes"][number];
type Item = PilotData["placements"][number];
export type Save = (
  payload: Record<string, unknown>,
  onError?: (message: string) => void,
) => Promise<boolean>;
type Actions = { save: Save; busy: boolean };
const labels = { PLANNED: "Planejada", TAUGHT: "Trabalhada", OPEN: "Pendente" };
const short = (day: string) => day.slice(5).split("-").reverse().join("/");
const simplify = (v: string) =>
  v
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const names = (item: Item) =>
  item.grade === 2 && item.term === 1 && item.code === "EF01MA19"
    ? "Atividade • Na papelaria"
    : chapters[item.grade === 2 ? 2 : 5]
        .filter((c) =>
          Object.values(c.targets).some((code) =>
            matchesChapter(c, code, item),
          ),
        )
        .map((c) => "Vida Matemática • " + c.title)
        .join(", ");
export function Matrix({
  data,
  staff,
}: {
  data: PilotData;
  staff: StaffGroup[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [selected, select] = useState(
    params.get("turma") ?? data.classes[0]?.id,
  );
  const group = data.classes.find((c) => c.id === selected) ?? data.classes[0];
  const [term, choose] = useState(
    Number(params.get("bimestre")?.match(/^[1-4]$/)?.[0] ?? 1),
  );
  const [view, open] = useState(
    data.teacher && params.get("aba") === "avaliacoes"
      ? "Avaliações"
      : "Planejamento",
  );
  const [showLab, setShowLab] = useState(false);
  useEffect(() => {
    if (!data.teacher) return;
    function toggleLab(event: KeyboardEvent) {
      if (!event.ctrlKey || !event.shiftKey || event.altKey || event.metaKey || event.key.toLowerCase() !== "l") return;
      event.preventDefault();
      if (event.repeat) return;
      setShowLab((visible) => !visible);
      if (showLab) open((current) => current === "Laboratório 2AFM" ? "Planejamento" : current);
    }
    window.addEventListener("keydown", toggleLab);
    return () => window.removeEventListener("keydown", toggleLab);
  }, [data.teacher, showLab]);
  const [pending, start] = useTransition();
  const [sending, setSending] = useState(false);
  const lock = useRef(false);
  const busy = pending || sending;
  const save: Save = async (payload, onError) => {
    if (lock.current || busy) return false;
    lock.current = true;
    setSending(true);
    try {
      const response = await fetch("/api/pilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, classId: group.id }),
      });
      const result = await response.json();
      if (!response.ok || !result.saved)
        throw Error(result.error ?? "Não foi possível salvar.");
      start(() => router.refresh());
      toast.success("Salvo no piloto local.");
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Falha ao salvar.";
      if (onError) onError(message);
      else toast.error(message);
      return false;
    } finally {
      lock.current = false;
      setSending(false);
    }
  };
  if (!group)
    return <p>Nenhuma turma de 2º ou 5º ano vinculada ao seu perfil.</p>;
  const roster = staff.find((s) => s.id === group.id);
  function syncAssessmentUrl(tab: string, classId: string, bimestre: number) {
    if (!data.teacher) return;
    const url = new URL(window.location.href);
    if (tab === "Avaliações") {
      url.searchParams.set("aba", "avaliacoes");
      url.searchParams.set("turma", classId);
      url.searchParams.set("bimestre", String(bimestre));
    } else if (url.searchParams.get("aba") === "avaliacoes") {
      url.searchParams.delete("aba");
    } else return;
    window.history.replaceState(null, "", url);
  }
  const grade = group.gradeYear === 2 ? 2 : 5;
  const items = data.placements.filter((i) => i.grade === grade);
  return (
    <section className={s.root}>
      <div className={s.head}>
        <div>
          <span className={s.kicker}>Piloto local · Dados fictícios</span>
          <div className={s.matrixTitle}>
            <h1>Matriz curricular</h1>
            {data.teacher && view === "Planejamento" && <PlanningHelp />}
          </div>
          <p>
            {data.teacher
              ? "Planeje as aulas e acompanhe o que a turma já trabalhou."
              : "Acompanhe as turmas e ajuste o calendário da escola."}
          </p>
        </div>
        <label>
          Turma
          <select
            aria-label="Turma"
            disabled={busy}
            value={group.id}
            onChange={(e) => {
              select(e.target.value);
              syncAssessmentUrl(view, e.target.value, term);
            }}
          >
            {data.classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} · {c.academicYear}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className={s.tabs}>
        {[
          "Planejamento",
          ...(data.teacher ? ["Evidências"] : []),
          data.teacher ? "Avaliações" : "Apoios",
          ...(!data.teacher || showLab ? ["Laboratório 2AFM"] : []),
        ].map((tab, i) => (
          <button
            key={tab}
            disabled={busy}
            aria-pressed={view === tab}
            onClick={() => {
              open(tab);
              syncAssessmentUrl(tab, group.id, term);
            }}
          >
            <Icon
              name={
                i === 0
                  ? "calendar"
                  : tab === "Evidências"
                    ? "chart"
                    : "sparkles"
              }
              size={17}
            />
            {tab}
          </button>
        ))}
        <button
          disabled={busy}
          onClick={() =>
            router.push(
              `/${data.teacher ? "professor" : "coordenacao"}/fluencia?turma=${group.id}&bimestre=${term}`,
            )
          }
        >
          Diagnóstico 2AFM →
        </button>
      </div>
      <div key={group.id}>
        {view === "Planejamento" ? (
          <Plan
            {...{
              group,
              term,
              setTerm: choose,
              items,
              save,
              busy,
              teacher: data.teacher,
            }}
          />
        ) : (view === "Avaliações" || view === "Apoios") && roster ? (
          <Studio
            term={term}
            choose={(next) => {
              choose(next);
              syncAssessmentUrl(view, group.id, next);
            }}
            coverage={group.coverage}
            group={roster}
            grade={grade}
            teacher={data.teacher}
            periods={group.periods}
            items={items}
            year={group.academicYear}
          />
        ) : view === "Evidências" ? (
          <Evidence {...{ group, items }} />
        ) : view === "Laboratório 2AFM" && (!data.teacher || showLab) ? (
          <Lab {...{ grade, save, busy, runs: data.runs }} />
        ) : null}
      </div>
    </section>
  );
}
function Plan({
  term,
  setTerm,
  group,
  items,
  teacher,
  save,
  busy,
}: Actions & {
  group: Group;
  items: Item[];
  teacher: boolean;
  term: number;
  setTerm: (t: number) => void;
}) {
  const [axis, setAxis] = useState(""),
    [month, setMonth] = useState(""),
    [state, setState] = useState(""),
    [query, search] = useState("");
  const clear = () => {
    setAxis("");
    setMonth("");
    setState("");
    search("");
  };
  const current = items.filter((i) => i.term === term);
  const period = group.periods.find((p) => p.term === term);
  const coverage = new Map(group.coverage.map((c) => [c.placementId, c.state]));
  const status = (item: Item) => coverage.get(item.id) ?? "OPEN";
  const done = current.filter((i) => status(i) === "TAUGHT").length;
  const planned = current.filter((i) => status(i) === "PLANNED").length;
  const visible = current.filter(
    (i) =>
      (!axis || axis === i.axis) &&
      (!month || Number(month) === i.month) &&
      (!state || state === status(i)) &&
      simplify(
        [
          i.code,
          i.topic,
          i.objective,
          i.sourceId,
          ...i.references,
          names(i),
        ].join(" "),
      ).includes(simplify(query.trim())),
  );
  return (
    <>
      <div className={s.periods}>
        {[1, 2, 3, 4].map((t) => {
          const p = group.periods.find((p) => p.term === t);
          return (
            <button
              key={t}
              aria-pressed={term === t}
              onClick={() => {
                setTerm(t);
                clear();
              }}
            >
              <b>{t}º bimestre</b>
              <span>
                {p ? short(p.start) + " – " + short(p.end) : "A definir"}
              </span>
            </button>
          );
        })}
      </div>
      {!teacher && (
        <details className={s.calendar} key={term}>
          <summary>Editar datas do {term}º bimestre para toda a escola</summary>
          <form
            className={s.row}
            onSubmit={(e) => {
              e.preventDefault();
              void save({
                kind: "period",
                term,
                ...Object.fromEntries(new FormData(e.currentTarget)),
              });
            }}
          >
            <label>
              Início
              <input
                type="date"
                name="start"
                required
                defaultValue={period?.start}
              />
            </label>
            <label>
              Fim
              <input
                type="date"
                name="end"
                required
                defaultValue={period?.end}
              />
            </label>
            <button disabled={busy} className={s.primary}>
              Salvar calendário
            </button>
          </form>
        </details>
      )}
      <div className={s.progress}>
        <div>
          <div className={s.between}>
            <strong>
              {done} de {current.length} ocorrências trabalhadas
            </strong>
            <b>{Math.round((100 * done) / current.length)}%</b>
          </div>
          <progress max={current.length} value={done} />
        </div>
        <div className={s.stats}>
          <span>
            <b>{planned}</b> planejadas
          </span>
          <span>
            <b>{current.length - done - planned}</b> pendentes
          </span>
          <span>
            <b>{new Set(current.map((i) => i.code)).size}</b> habilidades
          </span>
        </div>
      </div>
      <div className={s.box}>
        <div className={s.tools}>
          <label>
            Buscar
            <input
              placeholder="Código, tema ou jogo"
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <label>
            Eixo
            <select value={axis} onChange={(e) => setAxis(e.target.value)}>
              <option value="">Todos os eixos</option>
              {Array.from(new Set(current.map((i) => i.axis))).map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
          <label>
            Mês
            <select value={month} onChange={(e) => setMonth(e.target.value)}>
              <option value="">Ambos</option>
              <option value="1">1º mês</option>
              <option value="2">2º mês</option>
            </select>
          </label>
          <label>
            Situação
            <select value={state} onChange={(e) => setState(e.target.value)}>
              <option value="">Todas</option>
              {Object.entries(labels).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className={s.caption}>
          <strong>
            {visible.length} de {current.length} ocorrências
          </strong>
          <button onClick={clear}>Limpar filtros</button>
        </div>
        {!visible.length && (
          <p className={s.empty}>Nenhuma ocorrência com esses filtros.</p>
        )}
        {visible.map((i) => (
          <details className={s.item} key={i.id}>
            <summary>
              <span className={s.code}>{i.code}</span>
              <span className={s.title}>
                <strong>{i.topic}</strong>
                <small>
                  {i.month}º mês · {i.axis}
                  {!i.code.startsWith("EF0" + group.gradeYear)
                    ? " · Recomposição"
                    : ""}
                  {names(i) ? " · Com prática" : ""}
                </small>
              </span>
              <span className={s.badge} data-state={status(i)}>
                {labels[status(i)]}
              </span>
              <Icon name="chevron" size={16} />
            </summary>
            <div className={s.detail}>
              <p>{i.objective}</p>
              <small>
                Programa do {i.grade}º ano · {i.sourceId}, p. {i.page} ·{" "}
                {i.term}º bimestre, {i.month}º mês
              </small>
              {names(i) && (
                <p className={s.linked}>
                  <Icon name="games" size={19} />
                  {names(i)} · Prática formativa
                </p>
              )}
              {!!i.references.length && (
                <div className={s.refs}>
                  <b>Relações em revisão</b>
                  {i.references.map((r) => (
                    <p key={r}>{r}</p>
                  ))}
                </div>
              )}
              {teacher && (
                <>
                  <div className={s.row}>
                    {Object.entries(labels).map(([key, label]) => (
                      <button
                        aria-pressed={status(i) === key}
                        disabled={busy || status(i) === key}
                        key={key}
                        onClick={() =>
                          save({
                            kind: "coverage",
                            placementId: i.id,
                            state: key === "OPEN" ? null : key,
                          })
                        }
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <Observation {...{ group, save, busy, item: i }} />
                </>
              )}
            </div>
          </details>
        ))}
      </div>
      <p className={s.foot}>
        A contagem considera cada retomada no programa. Trabalhar uma habilidade
        não comprova domínio individual.
      </p>
    </>
  );
}
function Observation({
  group,
  item,
  save,
  busy,
}: Actions & { group: Group; item: Item }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const id = useRef("");
  const fieldId = useId();
  const title = "Registrar observação formativa";

  function close() {
    id.current = "";
    setError("");
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        className={s.observe}
        aria-haspopup="dialog"
        disabled={busy}
        onClick={() => setOpen(true)}
      >
        {title}
      </button>
      {open && (
        <ModalLayer
          className={s.observationLayer}
          label={title}
          dismiss={() => {
            if (!busy) close();
          }}
        >
          <form
            className={s.observationDialog}
            onSubmit={async (e) => {
              e.preventDefault();
              const fields = Object.fromEntries(new FormData(e.currentTarget));
              setError("");
              id.current ||= crypto.randomUUID();
              if (
                await save(
                  {
                    kind: "observation",
                    placementId: item.id,
                    id: id.current,
                    ...fields,
                    strategy: fields.strategy || null,
                    efficiency: Number(fields.efficiency) || null,
                    flexibility: Number(fields.flexibility) || null,
                  },
                  setError,
                )
              ) {
                close();
              }
            }}
          >
            <header className={s.observationHeader}>
              <h2>{title}</h2>
              <p>{group.name} · {item.term}º bimestre · {item.code} · {item.topic}</p>
            </header>
            <div className={s.observationBody}>
              <div className={s.observationHelp}>
                <p>
                  Registre o que um estudante fez ao resolver uma atividade desta
                  habilidade. Use o registro para escolher o que retomar ou qual
                  desafio propor na próxima aula.
                </p>
                <p>
                  Ele aparece na aba <strong>Evidências</strong> como prática
                  formativa. No Algoritmo de Análise de Fluência Matemática
                  (2AFM), o perfil bimestral é calculado com as respostas da prova
                  e a revisão do professor.
                </p>
              </div>
              <div className={s.observationFields}>
                <div>
                  <label htmlFor={fieldId + "-student"}>Estudante</label>
                  <select
                    id={fieldId + "-student"}
                    name="studentId"
                    required
                    disabled={busy}
                    defaultValue=""
                  >
                    <option value="">Selecione o estudante</option>
                    {group.students.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.firstName} {st.lastName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={fieldId + "-answer"}>Primeira resposta</label>
                  <select
                    id={fieldId + "-answer"}
                    aria-describedby={fieldId + "-answer-help"}
                    name="answer"
                    required
                    disabled={busy}
                    defaultValue=""
                  >
                    <option value="">Selecione o que aconteceu</option>
                    <option>Acerto</option>
                    <option>Erro</option>
                    <option value="Pista prévia">
                      Recebeu pista antes de responder
                    </option>
                    <option>Sem resposta</option>
                  </select>
                  <small id={fieldId + "-answer-help"}>
                    Considere a resposta antes da correção. Marque pista se a ajuda
                    indicou como resolver. Ler o enunciado em voz alta é um recurso de acesso.
                  </small>
                </div>
                <div>
                  <label htmlFor={fieldId + "-strategy"}>Estratégia</label>
                  <select
                    id={fieldId + "-strategy"}
                    aria-describedby={fieldId + "-strategy-help"}
                    name="strategy"
                    disabled={busy}
                  >
                    <option value="">Não observada</option>
                    {strategies.map((strategy) => (
                      <option key={strategy}>{strategy}</option>
                    ))}
                  </select>
                  <small id={fieldId + "-strategy-help"}>
                    Escolha o caminho que o estudante mostrou, por exemplo, contar nos dedos ou fazer um desenho.
                  </small>
                </div>
                {[
                  [
                    "efficiency",
                    "Eficiência",
                    "Como executou o caminho? Observe se precisou de ajuda e se usou passos adequados.",
                  ],
                  [
                    "flexibility",
                    "Flexibilidade",
                    "Conseguiu mostrar outro caminho ou explicar quando usaria cada jeito?",
                  ],
                ].map(([name, label, help]) => (
                  <div key={name}>
                    <label htmlFor={fieldId + "-" + name}>{label}</label>
                    <select
                      id={fieldId + "-" + name}
                      aria-describedby={fieldId + "-" + name + "-help"}
                      name={name}
                      disabled={busy}
                    >
                      <option value="">Não observada</option>
                      {[1, 2, 3, 4].map((v) => (
                        <option key={v} value={v}>Nível {v}</option>
                      ))}
                    </select>
                    <small id={fieldId + "-" + name + "-help"}>{help}</small>
                  </div>
                ))}
              </div>
              <RatingGuide />
              <p>
                Se não houve chance de observar um campo, mantenha <strong>Não observada</strong>.
                Ao escolher <strong>Sem resposta</strong>, registre uma estratégia ou um nível observado para salvar.
              </p>
            </div>
            <footer className={s.observationFooter}>
              {error && <p className={s.observationError} role="alert">{error}</p>}
              <button type="button" disabled={busy} onClick={close}>Cancelar</button>
              <button type="submit" disabled={busy} className={s.primary}>
                {busy ? "Salvando…" : "Salvar observação"}
              </button>
            </footer>
          </form>
        </ModalLayer>
      )}
    </>
  );
}
function Evidence({ group, items }: { group: Group; items: Item[] }) {
  const [student, setStudent] = useState("");
  const rows = group.evidence.filter(
    (r) => !student || r.studentId === student,
  );
  const eligible = rows.filter((r) => r.correct !== null);
  return (
    <div className={s.box}>
      <div className={s.pad}>
        <div className={s.head}>
          <div>
            <h2>Prática formativa</h2>
            <p>
              Até 50 registros recentes da turma. Sem classificação bimestral.
            </p>
          </div>
          <label>
            Estudante
            <select
              value={student}
              onChange={(e) => setStudent(e.target.value)}
            >
              <option value="">Todos</option>
              {group.students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.firstName} {st.lastName}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className={s.stats}>
          <span>
            <b>
              {eligible.length
                ? eligible.filter((r) => r.correct).length +
                  "/" +
                  eligible.length
                : "—"}
            </b>{" "}
            acertos iniciais
          </span>
          <span>
            <b>{rows.filter((r) => r.assisted).length}</b> com pista ou nova
            tentativa
          </span>
        </div>
      </div>
      {!rows.length && (
        <p className={s.empty}>
          Registre uma observação no planejamento ou conclua a feira com a conta
          do 5º ano.
        </p>
      )}
      {rows.map((r) => {
        const i = items.find((i) => i.id === r.placementId);
        const st = group.students.find((st) => st.id === r.studentId);
        return (
          <article className={s.record} key={r.id}>
            <small>
              {r.origin} ·{" "}
              {r.createdAt.slice(0, 10).split("-").reverse().join("/")} ·{" "}
              {i?.term}º bimestre · {i?.code}
            </small>
            <h3>
              {st?.firstName} {st?.lastName} · {i?.topic}
            </h3>
            <p>
              {r.correct === null
                ? r.assisted
                  ? "Pista prévia"
                  : "Sem resposta"
                : r.correct
                  ? "Acerto inicial"
                  : "Erro inicial"}
              {r.initialChoice !== null
                ? " · opção " + "ABCDEF"[r.initialChoice]
                : ""}
              {r.attempts ? " · " + r.attempts + " tentativa(s)" : ""}
              {r.elapsedMs !== null
                ? " · " + r.elapsedMs + " ms até a primeira resposta"
                : ""}
            </p>
            <p>
              Estratégia {r.origin === "Na papelaria" ? "informada " : ""}
              {r.strategy ?? "não observada"} · Eficiência {r.efficiency ?? "—"}{" "}
              · Flexibilidade {r.flexibility ?? "—"}
            </p>
          </article>
        );
      })}
    </div>
  );
}
