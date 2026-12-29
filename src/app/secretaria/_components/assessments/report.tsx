"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Empty, KpiGrid, Meter, PageTitle, PanelHead } from "../ui";
import { SecIcon } from "../ui-icons";
import {
  assessmentStatus,
  displayTitle,
  dimensions,
  type Assessment,
  type SchoolResult,
} from "../../_lib/assessment";
import { enrollmentFor, number, percent, schools } from "../../_lib/data";
import {
  simulateApplication,
  useAssessmentCatalog,
  useBrowserClock,
  useDemoManager,
} from "../../_lib/assessment-store";
import {
  AssessmentFacts,
  BackToHistory,
  Notice,
  QuestionImage,
  StatusBadge,
} from "./common";
import { StudentPreview } from "./student-preview";
import styles from "./assessments.module.css";

const percentage = (n: number, total: number) =>
  total ? (100 * n) / total : 0;
const schoolName = (id: SchoolResult["schoolId"]) =>
  schools.find((school) => school.id === id)?.name ?? id;
const accuracy = (row: SchoolResult, questions: number) =>
  row.delivered ? percentage(row.correct, row.delivered * questions) : null;
const showRate = (value: number | null) =>
  value === null ? "—" : percent(value);

export function AssessmentReportPage() {
  const id = useSearchParams().get("id");
  const { items, loading, error } = useAssessmentCatalog();
  const item = items.find(
    (entry) => entry.id === id && entry.publishedAt !== null,
  );
  if (loading) return <p role="status">Carregando relatório…</p>;
  return (
    <div className={`sec-page ${styles.page}`}>
      <BackToHistory />
      {error && <Notice>{error}</Notice>}
      {item ? (
        <AssessmentReport key={item.id} item={item} />
      ) : (
        <Empty message="Esta avaliação publicada não está disponível neste navegador." />
      )}
    </div>
  );
}

function AssessmentReport({ item }: { item: Assessment }) {
  const manager = useDemoManager();
  const now = useBrowserClock();
  const [preview, setPreview] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [caderno, setCaderno] = useState(false);
  const status = now === null ? null : assessmentStatus(item, now);
  const eligible =
    item.results?.reduce((sum, row) => sum + row.eligible, 0) ??
    item.schoolIds.reduce((sum, id) => sum + enrollmentFor(id, item.grade), 0);
  const delivered =
    item.results?.reduce((sum, row) => sum + row.delivered, 0) ?? 0;
  const correct = item.results?.reduce((sum, row) => sum + row.correct, 0) ?? 0;
  const reached = item.results?.filter((row) => row.delivered > 0).length ?? 0;
  const canSimulate = manager && (status === "open" || status === "closed");

  async function generate() {
    setPending(true);
    setError("");
    try {
      await simulateApplication(item.id);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível gerar os dados.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <PageTitle
        title={displayTitle(item)}
        description="Relatório da aplicação · dados fictícios"
        actions={
          <button
            type="button"
            className="sec-button secondary"
            onClick={() => setPreview(true)}
          >
            <SecIcon name="eye" size={17} /> Prévia como aluno
          </button>
        }
      />
      <section className="sec-panel">
        <PanelHead
          title="Dados da aplicação"
          subtitle="Horário de Brasília"
          actions={status && <StatusBadge status={status} />}
        />
        <AssessmentFacts item={item} />
      </section>
      {item.results ? (
        <>
          <KpiGrid
            items={[
              {
                title: "Escolas com entregas",
                value: `${reached}/${item.schoolIds.length}`,
                note: "Com pelo menos uma entrega",
                icon: "school",
                tone: "blue",
              },
              {
                title: "Alunos previstos",
                value: number(eligible),
                note: "Matrículas fictícias do recorte",
                icon: "users",
                tone: "blue",
              },
              {
                title: "Participação",
                value: percent(percentage(delivered, eligible)),
                note: `${number(delivered)} entregas de ${number(eligible)} previstos`,
                icon: "chart",
                tone: "blue",
              },
              {
                title: "Acertos nas entregas",
                value: showRate(
                  delivered
                    ? percentage(correct, delivered * item.questions.length)
                    : null,
                ),
                note: "Questões objetivas do caderno",
                icon: "target",
                tone: "blue",
              },
            ]}
          />
          <SchoolCharts
            rows={item.results}
            reached={reached}
            total={item.schoolIds.length}
            questions={item.questions.length}
          />
        </>
      ) : (
        <section className="sec-panel">
          <PanelHead
            title="Acompanhamento por escola"
            subtitle={`${item.schoolIds.length} escolas selecionadas · ${number(eligible)} alunos previstos na base fictícia`}
          />
          <Empty
            icon="chart"
            message={
              status === "scheduled"
                ? "A aplicação ainda está agendada. Os resultados fictícios podem ser gerados a partir da abertura."
                : "Esta demonstração ainda não tem registros de participação."
            }
          />
          {canSimulate && (
            <button
              type="button"
              className="sec-button secondary"
              disabled={pending}
              onClick={() => void generate()}
            >
              <SecIcon name="chart" size={17} />{" "}
              {pending ? "Gerando dados…" : "Gerar resultados fictícios"}
            </button>
          )}
          {!manager && (status === "open" || status === "closed") && (
            <p className={styles.hint}>
              Ative o perfil de gestão no histórico para simular a aplicação.
            </p>
          )}
          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
        </section>
      )}
      <details
        className="sec-panel"
        onToggle={(event) => setCaderno(event.currentTarget.open)}
      >
        <summary className={styles.bookSummary}>
          Conferir caderno e sondagens
        </summary>
        {caderno && (
          <ol className={styles.book}>
            {item.questions.map((question) => (
              <li key={question.id}>
                <strong>{question.prompt}</strong>
                {question.skill && <small>Habilidade · {question.skill}</small>}
                {question.image && <QuestionImage image={question.image} />}
                {question.source && <small>Fonte · {question.source}</small>}
                <ol type="A">
                  {question.options.map((option) => (
                    <li key={option.id}>
                      {option.text}
                      {option.id === question.correctId && (
                        <strong> · Gabarito</strong>
                      )}
                    </li>
                  ))}
                </ol>
                {question.probes &&
                  dimensions.map(({ key, label }) => {
                    const probe = question.probes![key];
                    return (
                      <div className={styles.probeReadout} key={key}>
                        <strong>
                          {label} · {probe.prompt}
                        </strong>
                        <ul>
                          {probe.options.map((option) => (
                            <li key={option.id}>
                              {option.text} · Nível {option.level}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
              </li>
            ))}
          </ol>
        )}
      </details>
      {preview && (
        <StudentPreview item={item} close={() => setPreview(false)} />
      )}
    </>
  );
}

function SchoolCharts({
  rows,
  reached,
  total,
  questions,
}: {
  rows: SchoolResult[];
  reached: number;
  total: number;
  questions: number;
}) {
  const [metric, setMetric] = useState<"participation" | "accuracy">(
    "participation",
  );
  const [scope, setScope] = useState<"all" | "delivered" | "pending">("all");
  const participation = (row: SchoolResult) =>
    percentage(row.delivered, row.eligible);
  const value = (row: SchoolResult) =>
    metric === "participation" ? participation(row) : accuracy(row, questions);
  const filtered = rows.filter(
    (row) =>
      scope === "all" ||
      (scope === "delivered" ? row.delivered > 0 : row.delivered === 0),
  );
  const ordered = filtered.sort(
    (a, b) =>
      (value(b) ?? -1) - (value(a) ?? -1) ||
      schoolName(a.schoolId).localeCompare(schoolName(b.schoolId), "pt-BR"),
  );
  const reach = percentage(reached, total);
  return (
    <>
      <div className={styles.charts}>
        <section className="sec-panel">
          <PanelHead
            title="Cobertura da rede"
            subtitle="Escolas com ao menos uma entrega simulada."
          />
          <figure className={styles.coverage}>
            <div
              className={styles.ring}
              style={{
                backgroundImage: `conic-gradient(var(--primary) ${reach}%, var(--divider) 0)`,
              }}
              aria-hidden="true"
            >
              <strong>{percent(reach)}</strong>
            </div>
            <figcaption>
              <span>
                <i /> Com entregas <b>{reached}</b>
              </span>
              <span>
                <i /> Sem entregas <b>{total - reached}</b>
              </span>
            </figcaption>
          </figure>
        </section>
        <section className="sec-panel">
          <PanelHead
            title="Escolas na aplicação"
            subtitle={
              metric === "participation"
                ? "Entregas ÷ alunos previstos por escola."
                : "Respostas corretas ÷ questões das provas entregues."
            }
          />
          <div className={styles.chartFilters}>
            <div
              className="sec-segments"
              role="group"
              aria-label="Indicador do gráfico"
            >
              <button
                type="button"
                aria-pressed={metric === "participation"}
                onClick={() => setMetric("participation")}
              >
                Participação
              </button>
              <button
                type="button"
                aria-pressed={metric === "accuracy"}
                onClick={() => setMetric("accuracy")}
              >
                Acertos
              </button>
            </div>
            <label className={styles.chartSelect}>
              Escolas
              <select
                aria-label="Filtrar escolas por entrega"
                value={scope}
                onChange={(event) =>
                  setScope(event.target.value as typeof scope)
                }
              >
                <option value="all">Todas</option>
                <option value="delivered">Com entregas</option>
                <option value="pending">Sem entregas</option>
              </select>
            </label>
          </div>
          {ordered.length ? (
            <ul
              className={styles.bars}
              aria-label={
                metric === "participation"
                  ? "Participação por escola"
                  : "Acertos por escola"
              }
            >
              {ordered.map((row) => (
                <li key={row.schoolId}>
                  <span>{schoolName(row.schoolId)}</span>
                  <Meter value={value(row) ?? 0} />
                  <strong>{showRate(value(row))}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <Empty message="Nenhuma escola corresponde ao filtro." />
          )}
        </section>
      </div>
      <section className="sec-panel">
        <PanelHead
          title="Detalhamento por escola"
          subtitle="O filtro de escolas também se aplica à tabela."
        />
        {ordered.length ? (
          <div
            className="sec-table-scroll"
            tabIndex={0}
            role="region"
            aria-label="Tabela de resultados por escola"
          >
            <table className={`sec-table ${styles.schoolTable}`}>
              <thead>
                <tr>
                  <th scope="col">Escola</th>
                  <th scope="col">Previstos</th>
                  <th scope="col">Entregas</th>
                  <th scope="col">Participação</th>
                  <th scope="col">Acertos</th>
                  <th scope="col">Situação</th>
                </tr>
              </thead>
              <tbody>
                {ordered.map((row) => (
                  <tr key={row.schoolId}>
                    <th scope="row">
                      <Link
                        className="sec-text-link"
                        href={`/secretaria/escolas/${row.schoolId}`}
                      >
                        {schoolName(row.schoolId)}
                      </Link>
                    </th>
                    <td>{number(row.eligible)}</td>
                    <td>{number(row.delivered)}</td>
                    <td>{percent(participation(row))}</td>
                    <td>{showRate(accuracy(row, questions))}</td>
                    <td>
                      <span
                        className={styles.badge}
                        data-status={row.delivered ? "open" : "draft"}
                      >
                        {row.delivered ? "Com entregas" : "Sem entregas"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty message="Nenhuma escola corresponde ao filtro." />
        )}
      </section>
    </>
  );
}
