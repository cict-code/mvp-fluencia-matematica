"use client";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { ModalLayer } from "@/components/modal-layer";
import {
  assessmentPath,
  cycleLabel,
  probeCount,
  scheduleLabel,
  statusLabels,
  type Assessment,
  type AssessmentStatus,
  type Issue,
  type Question,
} from "../../_lib/assessment";
import { setDemoManager } from "../../_lib/assessment-store";
import { SecIcon } from "../ui-icons";
import styles from "./assessments.module.css";

export function BackToHistory() {
  return (
    <Link className="sec-text-link" href={assessmentPath}>
      <SecIcon name="back" size={16} /> Avaliações
    </Link>
  );
}
export function StatusBadge({ status }: { status: AssessmentStatus }) {
  return (
    <span className={styles.badge} data-status={status}>
      {statusLabels[status]}
    </span>
  );
}
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div className={styles.notice}>
      <SecIcon name="info" size={18} />
      <p>{children}</p>
    </div>
  );
}
export function DemoProfile({ manager }: { manager: boolean }) {
  return (
    <div className={styles.profile}>
      <div>
        <strong>
          {manager
            ? "Perfil de gestão demonstrativo"
            : "Consulta demonstrativa"}
        </strong>
        <p>
          {manager
            ? "Alterações ficam neste navegador. Use somente dados fictícios."
            : "Ative o perfil de gestão para criar e testar avaliações neste navegador."}
        </p>
      </div>
      <button
        className={`sec-button ${manager ? "secondary" : "primary"}`}
        type="button"
        onClick={() => setDemoManager(!manager)}
      >
        {manager ? "Voltar à consulta" : "Ativar perfil de gestão"}
      </button>
    </div>
  );
}
export function Dialog({
  title,
  close,
  children,
  reading = false,
}: {
  title: string;
  close?: () => void;
  children: ReactNode;
  reading?: boolean;
}) {
  return (
    <ModalLayer className={styles.overlay} label={title} dismiss={close}>
      <section className={`${styles.dialog} ${reading ? styles.reading : ""}`}>
        <div className={styles.dialogHead}>
          <h2>{title}</h2>
          {close && (
            <button
              type="button"
              className={styles.iconButton}
              aria-label="Fechar"
              onClick={close}
            >
              <SecIcon name="close" size={18} />
            </button>
          )}
        </div>
        {children}
      </section>
    </ModalLayer>
  );
}
export function AssessmentFacts({ item }: { item: Assessment }) {
  const questions = item.questions.length;
  const probes = probeCount(item.questions);
  return (
    <dl className={styles.facts}>
      <div>
        <dt>Etapa</dt>
        <dd>
          {cycleLabel(item.cycle)} · {item.year || "Ano a definir"}
        </dd>
      </div>
      <div>
        <dt>Público</dt>
        <dd>
          {item.grade}º ano · {item.schoolIds.length} escola
          {item.schoolIds.length === 1 ? "" : "s"}
        </dd>
      </div>
      <div>
        <dt>Abertura</dt>
        <dd>{scheduleLabel(item.opensAt)}</dd>
      </div>
      <div>
        <dt>Fechamento</dt>
        <dd>{scheduleLabel(item.closesAt)}</dd>
      </div>
      <div>
        <dt>Duração</dt>
        <dd>{item.duration ? `${item.duration} min` : "A definir"}</dd>
      </div>
      <div>
        <dt>Caderno</dt>
        <dd>
          {questions} {questions === 1 ? "questão" : "questões"} · {probes}{" "}
          {probes === 1 ? "sondagem" : "sondagens"}
        </dd>
      </div>
    </dl>
  );
}
export function Issues({
  issues,
  onQuestion,
}: {
  issues: Issue[];
  onQuestion: (id: string) => void;
}) {
  if (!issues.length) return null;
  return (
    <div role="alert" className={styles.issues}>
      <strong>Confira os campos indicados</strong>
      <ul>
        {issues.map(({ message, questionId }) => (
          <li key={message}>
            {questionId ? (
              <button
                type="button"
                className="sec-text-link"
                onClick={() => onQuestion(questionId)}
              >
                {message}
              </button>
            ) : (
              message
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
export function QuestionImage({
  image,
}: {
  image: NonNullable<Question["image"]>;
}) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const element = ref.current;
    const source = URL.createObjectURL(image.file);
    if (element) element.src = source;
    return () => URL.revokeObjectURL(source);
  }, [image.file]);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Blob local, sem otimização no servidor.
    <img ref={ref} className={styles.questionImage} alt={image.description} />
  );
}
