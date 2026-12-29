import { useState } from "react";
import { Icon } from "@/components/icons";
import { ModalLayer } from "@/components/modal-layer";
import { supportLabels, type Forms } from "@/lib/pilot/exam";
import type { StaffGroup } from "@/lib/pilot/exam-server";
import { Days, plan, useExamAction } from "./exam-controls";
import { AssessmentRoster, ExamDownload } from "./assessment-roster";
import { Visual } from "./visual";
import styles from "./assessments.module.css";
import s from "./pilot.module.css";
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
  const { busy, message, say, send } = useExamAction();
  const forms = group.previews[term - 1];
  const exam = group.exams.find((e) => e.term === term);
  const period = periods.find((p) => p.term === term);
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
              <header className={styles.overview}>
                <div>
                  <span className={s.kicker}>
                    {group.name} · {year}
                  </span>
                  <h2>Avaliação do {term}º bimestre</h2>
                  <p>
                    {forms.A.length} questões · {grade}º ano
                    {period &&
                      ` · ${period.start.split("-").reverse().join("/")} a ${period.end.split("-").reverse().join("/")}`}
                  </p>
                </div>
                <div className={styles.examActions}>
                  <ExamPreview {...{ forms, term, items, coverage }} />
                  <ExamDownload forms={forms} grade={grade} term={term} />
                </div>
              </header>
              <AssessmentRoster group={group} term={term} />
            </div>
            {!exam && (
              <details className={styles.manage} key={group.id + term}>
                <summary>Preparar e publicar avaliação</summary>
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
              </details>
            )}
          </>
        )}
      </fieldset>
    </div>
  );
}

function ExamPreview({
  forms,
  term,
  items,
  coverage,
}: Pick<Props, "term" | "items" | "coverage"> & { forms: Forms }) {
  const [open, setOpen] = useState(false);
  const [v, setVariant] = useState<keyof Forms>("A");
  const close = () => setOpen(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setVariant("A");
          setOpen(true);
        }}
      >
        Ver avaliação
      </button>
      {open && (
        <ModalLayer
          className={styles.dialog}
          label={`Avaliação do ${term}º bimestre`}
          dismiss={close}
        >
          <div className={styles.previewPanel}>
            <header className={styles.previewHeader}>
              <div className={s.between}>
                <h2>Avaliação do {term}º bimestre</h2>
                <button type="button" aria-label="Fechar" onClick={close}>
                  <Icon name="close" size={16} />
                </button>
              </div>
              <div
                className={styles.examActions}
                role="group"
                aria-label="Caderno"
              >
                <button
                  type="button"
                  aria-pressed={v === "A"}
                  onClick={() => setVariant("A")}
                >
                  Avaliação inicial
                </button>
                <button
                  type="button"
                  aria-pressed={v === "R"}
                  onClick={() => setVariant("R")}
                >
                  Reposição
                </button>
              </div>
            </header>
            <div
              className={styles.previewQuestions}
              key={v}
              tabIndex={0}
              role="region"
              aria-label="Questões do caderno"
            >
              {forms[v].map((q) => {
                const candidates = items.filter(
                  (i) => i.term === term && i.code === q.code,
                );
                const taught = candidates.some((i) =>
                  coverage.some(
                    (c) => c.placementId === i.id && c.state === "TAUGHT",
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
                    <ol type="A">
                      {q.options.map((option, index) => (
                        <li key={index}>{option}</li>
                      ))}
                    </ol>
                    <b>Gabarito · {q.options[q.correct]}</b>
                  </article>
                );
              })}
            </div>
          </div>
        </ModalLayer>
      )}
    </>
  );
}
