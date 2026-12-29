"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Empty, PageTitle, PanelHead } from "../ui";
import { SecIcon } from "../ui-icons";
import { grades, schools } from "../../_lib/data";
import {
  assessmentPath,
  checkQuestions,
  checkSchedule,
  cycles,
  minimumProbes,
  newAssessment,
  newQuestion,
  probeCount,
  reportUrl,
  type Assessment,
  type Issue,
  type Question,
} from "../../_lib/assessment";
import {
  saveAssessment,
  useAssessmentCatalog,
  useDemoManager,
} from "../../_lib/assessment-store";
import {
  AssessmentFacts,
  BackToHistory,
  DemoProfile,
  Dialog,
  Issues,
} from "./common";
import { QuestionFields } from "./question-fields";
import styles from "./assessments.module.css";

const steps = ["Aplicação", "Questões e sondagens", "Revisão"];

export function AssessmentEditorPage() {
  const id = useSearchParams().get("id");
  const manager = useDemoManager();
  const { loading, items, error } = useAssessmentCatalog();
  const original = items.find(
    (item) => item.id === id && item.publishedAt === null,
  );
  return (
    <div className={`sec-page ${styles.page}`}>
      <BackToHistory />
      <PageTitle
        title={id ? "Editar avaliação" : "Nova avaliação de fluência"}
        description="Configure a aplicação, monte o caderno e revise a publicação demonstrativa."
      />
      {!manager ? (
        <DemoProfile manager={false} />
      ) : loading ? (
        <p role="status">Abrindo editor…</p>
      ) : error ? (
        <Empty message={error} />
      ) : id && !original ? (
        <Empty message="O rascunho não está disponível neste navegador." />
      ) : (
        <AssessmentEditor key={id ?? "new"} original={original} />
      )}
    </div>
  );
}

function AssessmentEditor({ original }: { original?: Assessment }) {
  const router = useRouter();
  const [item, setItem] = useState(() => original ?? newAssessment());
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(item.questions[0].id);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imagePending, setImagePending] = useState(false);
  const busy = saving || imagePending;
  const [confirm, setConfirm] = useState<"publish" | "remove" | "help" | null>(
    null,
  );
  const lock = useRef(false);
  const section = useRef<HTMLElement>(null);
  const current =
    item.questions.find((question) => question.id === selected) ??
    item.questions[0];
  const index = item.questions.indexOf(current);
  const probes = probeCount(item.questions);

  useEffect(() => {
    if (!dirty) return;
    const protect = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, [dirty]);

  function update(changes: Partial<Assessment>) {
    setDirty(true);
    setItem((entry) => ({ ...entry, ...changes }));
  }
  function updateQuestion(id: string, changes: Partial<Question>) {
    setDirty(true);
    setItem((entry) => ({
      ...entry,
      questions: entry.questions.map((question) =>
        question.id === id ? { ...question, ...changes } : question,
      ),
    }));
  }
  function focusStep() {
    window.requestAnimationFrame(() => {
      section.current?.focus({ preventScroll: true });
      section.current?.scrollIntoView({ block: "start" });
    });
  }
  function go(target: number) {
    setError("");
    const scheduleIssues = target > 0 ? checkSchedule(item) : [];
    if (scheduleIssues.length) {
      setStep(0);
      setIssues(scheduleIssues);
      return;
    }
    const questionIssues = target === 2 ? checkQuestions(item.questions) : [];
    if (questionIssues.length) {
      setStep(1);
      setIssues(questionIssues);
      return;
    }
    setIssues([]);
    setStep(target);
    focusStep();
  }
  function addQuestion() {
    const question = newQuestion();
    update({ questions: [...item.questions, question] });
    setSelected(question.id);
    setIssues([]);
  }
  function moveQuestion(offset: -1 | 1) {
    const neighbor = index + offset;
    if (neighbor < 0 || neighbor >= item.questions.length) return;
    const questions = [...item.questions];
    [questions[index], questions[neighbor]] = [
      questions[neighbor],
      questions[index],
    ];
    update({ questions });
    setIssues([]);
  }
  function removeQuestion() {
    const questions = item.questions.filter(
      (question) => question.id !== current.id,
    );
    if (!questions.length) return;
    update({ questions });
    setSelected(questions[Math.min(index, questions.length - 1)].id);
    setIssues([]);
    setConfirm(null);
  }

  async function save(publish: boolean) {
    if (lock.current) return;
    lock.current = true;
    setSaving(true);
    setError("");
    try {
      const saved = await saveAssessment(item, publish);
      setConfirm(null);
      setDirty(false);
      router.push(publish ? reportUrl(saved.id) : assessmentPath);
    } catch (cause) {
      setConfirm(null);
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível salvar a avaliação.",
      );
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }

  return (
    <>
      <ol className={styles.steps} aria-label="Etapas da criação">
        {steps.map((label, i) => (
          <li key={label}>
            <button
              type="button"
              aria-current={step === i ? "step" : undefined}
              disabled={busy}
              onClick={() => go(i)}
            >
              <span>{i + 1}</span>
              {label}
            </button>
          </li>
        ))}
      </ol>
      <fieldset className={styles.editor} disabled={busy}>
        <section
          ref={section}
          tabIndex={-1}
          aria-label={steps[step]}
          className={styles.stepContent}
        >
          {step === 0 && <ApplicationFields item={item} update={update} />}
          {step === 1 && (
            <div className={styles.composer}>
              <aside className={`sec-panel ${styles.questionNav}`}>
                <PanelHead
                  title="Caderno"
                  actions={
                    <button
                      type="button"
                      className={styles.help}
                      aria-haspopup="dialog"
                      aria-label="Entender as sondagens"
                      onClick={() => setConfirm("help")}
                    >
                      <SecIcon name="circle-question-mark" size={21} />
                    </button>
                  }
                  subtitle={`${item.questions.length} ${item.questions.length === 1 ? "questão" : "questões"} · ${probes} ${probes === 1 ? "sondagem" : "sondagens"}`}
                />
                <div
                  className={styles.questionLinks}
                  role="group"
                  aria-label="Selecionar questão"
                >
                  {item.questions.map((question, i) => (
                    <button
                      key={question.id}
                      type="button"
                      aria-pressed={current.id === question.id}
                      aria-label={`Selecionar questão ${i + 1}${question.probes ? ", com sondagem" : ""}`}
                      onClick={() => setSelected(question.id)}
                    >
                      <span>{i + 1}</span>
                      <strong>
                        {question.prompt.trim() || "Sem enunciado"}
                      </strong>
                      {question.probes && <SecIcon name="target" size={16} />}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="sec-button secondary"
                  onClick={addQuestion}
                >
                  <SecIcon name="plus" size={17} /> Adicionar questão
                </button>
                <p className={styles.hint}>
                  {probes >= minimumProbes
                    ? "Mínimo de sondagens atingido."
                    : `Selecione pelo menos ${minimumProbes} questões para sondagem.`}
                </p>
              </aside>
              <QuestionFields
                key={current.id}
                question={current}
                number={index + 1}
                total={item.questions.length}
                onChange={(change) => updateQuestion(current.id, change)}
                onImagePending={setImagePending}
                onMove={moveQuestion}
                onRemove={() => setConfirm("remove")}
              />
            </div>
          )}
          {step === 2 && (
            <section className="sec-panel">
              <PanelHead
                title="Revisar aplicação"
                subtitle="Confira as datas, o público e as sondagens antes de publicar."
              />
              <AssessmentFacts item={item} />
              <h3>Questões e sondagens</h3>
              <ol className={styles.reviewList}>
                {item.questions.map((question) => (
                  <li key={question.id}>
                    <div>
                      <strong>{question.prompt}</strong>
                      <small>
                        {question.options.length} alternativas
                        {question.skill && ` · ${question.skill}`}
                        {question.image && " · Com imagem"}
                      </small>
                    </div>
                    {question.probes && (
                      <span className={styles.badge} data-status="scheduled">
                        2 perguntas de sondagem
                      </span>
                    )}
                    <button
                      type="button"
                      className="sec-text-link"
                      onClick={() => {
                        setSelected(question.id);
                        go(1);
                      }}
                    >
                      Editar
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <Issues
            issues={issues}
            onQuestion={(id) => {
              setSelected(id);
              focusStep();
            }}
          />
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </section>
        <div className={styles.editorActions}>
          {step > 0 ? (
            <button
              type="button"
              className="sec-button secondary"
              onClick={() => go(step - 1)}
            >
              <SecIcon name="back" size={16} /> Voltar
            </button>
          ) : (
            <Link
              className="sec-button secondary"
              href={assessmentPath}
              onNavigate={(event) => {
                if (
                  dirty &&
                  !window.confirm(
                    "Voltar ao histórico sem salvar as alterações desta avaliação?",
                  )
                )
                  event.preventDefault();
              }}
            >
              Cancelar
            </Link>
          )}
          <div className={styles.actions}>
            <button
              type="button"
              className="sec-button secondary"
              onClick={() => void save(false)}
            >
              Salvar rascunho
            </button>
            {step < 2 ? (
              <button
                type="button"
                className="sec-button primary"
                onClick={() => go(step + 1)}
              >
                Continuar <SecIcon name="arrow" size={16} />
              </button>
            ) : (
              <button
                type="button"
                className="sec-button primary"
                onClick={() => setConfirm("publish")}
              >
                Publicar demonstração
              </button>
            )}
          </div>
        </div>
      </fieldset>
      {confirm === "publish" && (
        <Dialog
          title="Publicar avaliação demonstrativa?"
          close={saving ? undefined : () => setConfirm(null)}
        >
          <p>
            O caderno será fechado para edição e aparecerá no histórico deste
            navegador. Nenhuma escola receberá uma avaliação real.
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              className="sec-button secondary"
              disabled={saving}
              onClick={() => setConfirm(null)}
            >
              Voltar à revisão
            </button>
            <button
              type="button"
              className="sec-button primary"
              disabled={saving}
              onClick={() => void save(true)}
            >
              {saving ? "Publicando…" : "Confirmar publicação"}
            </button>
          </div>
        </Dialog>
      )}
      {confirm === "help" && (
        <Dialog
          title="Para que servem as sondagens?"
          close={() => setConfirm(null)}
        >
          <p>
            São duas perguntas depois da resposta principal. A de eficiência
            explora como o aluno resolveu. A de flexibilidade explora se ele
            reconhece ou consegue usar outro caminho.
          </p>
          <p>
            Selecione pelo menos quatro questões e associe um nível de 1 a 4 a
            cada alternativa. Na prévia, a opção escolhida gera um sinal por
            dimensão para testar a rubrica.
          </p>
        </Dialog>
      )}
      {confirm === "remove" && (
        <Dialog
          title={`Remover a questão ${index + 1}?`}
          close={() => setConfirm(null)}
        >
          <p>
            O enunciado, as alternativas e as sondagens desta questão serão
            retirados do rascunho.
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              className="sec-button secondary"
              onClick={() => setConfirm(null)}
            >
              Manter questão
            </button>
            <button
              type="button"
              className="sec-button primary"
              onClick={removeQuestion}
            >
              Remover questão
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}

function ApplicationFields({
  item,
  update,
}: {
  item: Assessment;
  update: (changes: Partial<Assessment>) => void;
}) {
  return (
    <div className={styles.application}>
      <section className="sec-panel">
        <PanelHead
          title="Dados da avaliação"
          subtitle="Identifique a etapa e o ano escolar da aplicação."
        />
        <div className={styles.fieldStack}>
          <label>
            Título da avaliação
            <input
              value={item.title}
              placeholder="Ex.: Avaliação diagnóstica de fluência"
              maxLength={160}
              onChange={(event) => update({ title: event.target.value })}
            />
          </label>
          <div className={styles.fieldGrid}>
            <label>
              Ano letivo
              <input
                type="number"
                min={2000}
                max={9999}
                value={item.year}
                onChange={(event) =>
                  update({
                    year: event.target.value ? Number(event.target.value) : "",
                  })
                }
              />
            </label>
            <label>
              Ano escolar
              <select
                aria-label="Ano escolar"
                value={item.grade}
                onChange={(event) =>
                  update({
                    grade: Number(event.target.value) as Assessment["grade"],
                  })
                }
              >
                {grades.map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}º ano
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Etapa de aplicação
            <select
              aria-label="Etapa de aplicação"
              value={item.cycle}
              onChange={(event) =>
                update({ cycle: event.target.value as Assessment["cycle"] })
              }
            >
              {cycles.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.label} · {entry.when}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>
      <section className="sec-panel">
        <PanelHead
          title="Janela e duração"
          subtitle="Datas e horários de Brasília."
        />
        <div className={styles.fieldStack}>
          <label>
            Abertura
            <input
              type="datetime-local"
              value={item.opensAt}
              onChange={(event) => update({ opensAt: event.target.value })}
            />
          </label>
          <label>
            Fechamento
            <input
              type="datetime-local"
              value={item.closesAt}
              onChange={(event) => update({ closesAt: event.target.value })}
            />
          </label>
          <label>
            Duração por aluno (minutos)
            <input
              type="number"
              min={1}
              step={1}
              value={item.duration}
              placeholder="Ex.: 40"
              onChange={(event) =>
                update({
                  duration: event.target.value
                    ? Number(event.target.value)
                    : "",
                })
              }
            />
          </label>
        </div>
      </section>
      <section className={`sec-panel ${styles.audience}`}>
        <PanelHead
          title="Escolas participantes"
          subtitle={`${item.schoolIds.length} de ${schools.length} escolas da base fictícia selecionadas`}
          actions={
            <button
              className="sec-button secondary"
              type="button"
              onClick={() =>
                update({
                  schoolIds:
                    item.schoolIds.length === schools.length
                      ? []
                      : schools.map((school) => school.id),
                })
              }
            >
              {item.schoolIds.length === schools.length
                ? "Desmarcar todas"
                : "Selecionar todas"}
            </button>
          }
        />
        <div className={styles.schools}>
          {schools.map((school) => (
            <label key={school.id} className={styles.checkbox}>
              <input
                type="checkbox"
                checked={item.schoolIds.includes(school.id)}
                onChange={(event) =>
                  update({
                    schoolIds: event.target.checked
                      ? [...item.schoolIds, school.id]
                      : item.schoolIds.filter((value) => value !== school.id),
                  })
                }
              />
              <span>
                {school.name}
                <small>{school.area}</small>
              </span>
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
