"use client";
import Link from "next/link";
import { useState } from "react";
import { Empty, PageTitle, PanelHead } from "../ui";
import { SecIcon } from "../ui-icons";
import {
  assessmentPath,
  assessmentStatus,
  cycleLabel,
  cycles,
  displayTitle,
  editorUrl,
  probeCount,
  reportUrl,
  scheduleLabel,
  statusLabels,
  type AssessmentStatus,
  type Cycle,
} from "../../_lib/assessment";
import {
  useAssessmentCatalog,
  useBrowserClock,
  useDemoManager,
} from "../../_lib/assessment-store";
import { DemoProfile, Notice, StatusBadge } from "./common";
import styles from "./assessments.module.css";

export function AssessmentHistory() {
  const { items, loading, error } = useAssessmentCatalog();
  const manager = useDemoManager();
  const now = useBrowserClock();
  const [year, setYear] = useState("");
  const [cycle, setCycle] = useState<Cycle | "">("");
  const [status, setStatus] = useState<AssessmentStatus | "">("");
  const [query, setQuery] = useState("");
  const visible = items.filter((item) => manager || item.publishedAt !== null);
  const years = [
    ...new Set(
      visible.flatMap((item) => (item.year === "" ? [] : [item.year])),
    ),
  ].sort((a, b) => b - a);
  const activeYear = years.includes(Number(year)) ? year : "";
  const activeStatus = !manager && status === "draft" ? "" : status;
  const byYear = visible.filter(
    (item) => !activeYear || String(item.year) === activeYear,
  );
  const filtered = byYear
    .map((item) => ({ item, status: assessmentStatus(item, now ?? 0) }))
    .filter(
      (row) =>
        (!cycle || row.item.cycle === cycle) &&
        (!activeStatus || row.status === activeStatus) &&
        displayTitle(row.item)
          .toLocaleLowerCase("pt-BR")
          .includes(query.trim().toLocaleLowerCase("pt-BR")),
    )
    .sort((a, b) => b.item.updatedAt - a.item.updatedAt);
  return (
    <div className={`sec-page ${styles.page}`}>
      <PageTitle
        title="Avaliações de fluência"
        description="Planeje as aplicações da rede e acompanhe a participação das escolas."
        actions={
          manager && (
            <Link
              className="sec-button primary"
              href={assessmentPath + "/nova"}
            >
              <SecIcon name="plus" size={17} /> Nova avaliação
            </Link>
          )
        }
      />
      <DemoProfile manager={manager} />
      {error && <Notice>{error}</Notice>}
      <section className="sec-panel">
        <PanelHead
          title="Calendário de aplicações"
          subtitle="Planejamento mínimo de cinco aplicações por ano letivo."
        />
        <div
          className={styles.cycles}
          aria-label="Filtrar pela etapa do calendário"
          role="group"
        >
          {cycles
            .filter((item) => item.id !== "extra")
            .map((item) => {
              const count = byYear.filter(
                (entry) => entry.cycle === item.id,
              ).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={cycle === item.id}
                  onClick={() => setCycle(cycle === item.id ? "" : item.id)}
                >
                  <strong>{item.label}</strong>
                  <span>{item.when}</span>
                  <small>
                    {count
                      ? `${count} ${count === 1 ? "avaliação" : "avaliações"}`
                      : "Sem avaliação"}
                  </small>
                </button>
              );
            })}
        </div>
      </section>
      <section className="sec-panel">
        <PanelHead
          title="Histórico de avaliações"
          subtitle={
            loading || now === null
              ? "Carregando avaliações…"
              : `${filtered.length} ${filtered.length === 1 ? "avaliação" : "avaliações"}`
          }
        />
        <div className={styles.filters}>
          <label>
            Buscar pelo título
            <input
              type="search"
              placeholder="Ex.: Diagnóstica"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label>
            Ano letivo
            <select
              aria-label="Ano letivo"
              value={activeYear}
              onChange={(event) => setYear(event.target.value)}
            >
              <option value="">Todos</option>
              {years.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label>
            Etapa
            <select
              aria-label="Etapa"
              value={cycle}
              onChange={(event) => setCycle(event.target.value as Cycle | "")}
            >
              <option value="">Todas</option>
              {cycles.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Situação
            <select
              aria-label="Situação"
              value={activeStatus}
              onChange={(event) =>
                setStatus(event.target.value as AssessmentStatus | "")
              }
            >
              <option value="">Todas</option>
              {Object.entries(statusLabels)
                .filter(([key]) => manager || key !== "draft")
                .map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
            </select>
          </label>
          {(query || year || cycle || status) && (
            <button
              type="button"
              className="sec-button secondary"
              onClick={() => {
                setQuery("");
                setCycle("");
                setYear("");
                setStatus("");
              }}
            >
              Limpar filtros
            </button>
          )}
        </div>
        {loading || now === null ? (
          <p role="status">Carregando histórico…</p>
        ) : filtered.length ? (
          <div className={styles.history}>
            <div className={styles.historyHead} aria-hidden="true">
              <span>Avaliação</span>
              <span>Janela de aplicação</span>
              <span>Situação</span>
              <span />
            </div>
            <ul>
              {filtered.map(({ item, status: state }) => {
                const probes = probeCount(item.questions);
                return (
                  <li key={item.id} className={styles.historyRow}>
                    <div className={styles.historyTitle}>
                      <span className={styles.historyIcon}>
                        <SecIcon name="activities" size={19} />
                      </span>
                      <div>
                        <strong>{displayTitle(item)}</strong>
                        <small>
                          {item.grade}º ano · {cycleLabel(item.cycle)}
                          {item.year ? ` · ${item.year}` : ""}
                        </small>
                        <small>
                          {item.questions.length}{" "}
                          {item.questions.length === 1 ? "questão" : "questões"}{" "}
                          · {probes} {probes === 1 ? "sondagem" : "sondagens"}
                        </small>
                      </div>
                    </div>
                    <div className={styles.historyDates}>
                      <span>{scheduleLabel(item.opensAt)}</span>
                      <small>até {scheduleLabel(item.closesAt)}</small>
                    </div>
                    <div>
                      <StatusBadge status={state} />
                    </div>
                    <Link
                      className="sec-button secondary"
                      href={
                        state === "draft"
                          ? editorUrl(item.id)
                          : reportUrl(item.id)
                      }
                      aria-label={`${state === "draft" ? "Editar" : "Abrir relatório"} · ${displayTitle(item)}`}
                    >
                      {state === "draft" ? "Editar" : "Ver relatório"}{" "}
                      <SecIcon name="arrow" size={15} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <Empty message="Nenhuma avaliação corresponde aos filtros." />
        )}
      </section>
    </div>
  );
}
