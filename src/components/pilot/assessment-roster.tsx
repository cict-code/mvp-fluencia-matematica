import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/icons";
import { ModalLayer } from "@/components/modal-layer";
import { statusLabels, type Forms } from "@/lib/pilot/exam";
import type { StaffGroup } from "@/lib/pilot/exam-server";
import s from "./pilot.module.css";
import styles from "./assessments.module.css";

const normalizeName = (name: string) =>
  name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("pt-BR");

export function AssessmentRoster({
  group,
  term,
}: {
  group: StaffGroup;
  term: number;
}) {
  const [query, setQuery] = useState("");
  const [situation, setSituation] = useState("");
  const exam = group.exams.find((e) => e.term === term);
  const attempts = new Map(exam?.attempts.map((a) => [a.studentId, a]));
  const roster = [...group.roster]
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
    .map((student) => {
      const attempt = attempts.get(student.id);
      const status = attempt
        ? statusLabels[attempt.status] +
          (attempt.expired ? " · Prazo encerrado" : "")
        : exam
          ? "Sem aplicação"
          : "Não publicada";
      return { student, attempt, status };
    });
  const situations = [...new Set(roster.map(({ status }) => status))].sort(
    (a, b) => a.localeCompare(b, "pt-BR"),
  );
  const name = normalizeName(query.trim());
  const results = roster.filter(
    ({ student, status }) =>
      normalizeName(student.name).includes(name) &&
      (!situation || status === situation),
  );
  const delivered =
    exam?.attempts.filter((a) => a.correct !== null).length ?? 0;
  return (
    <>
      <div className={styles.listHead}>
        <h3>Alunos da turma</h3>
        <small>
          {roster.length} alunos · {delivered}{" "}
          {delivered === 1 ? "entrega" : "entregas"}
        </small>
      </div>
      {roster.length > 0 && (
        <div
          className={styles.rosterFilters}
          role="group"
          aria-label="Filtrar alunos"
        >
          <label>
            Buscar por nome
            <input
              type="search"
              placeholder="Nome do aluno"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <div className={styles.situationFilter}>
            <label>
              Situação da avaliação
              <select
                value={situation}
                onChange={(event) => setSituation(event.target.value)}
              >
                <option value="">Todas as situações</option>
                {situations.map((status) => (
                  <option key={status}>{status}</option>
                ))}
                {situation && !situations.includes(situation) && (
                  <option>{situation}</option>
                )}
              </select>
            </label>
            <SituationHelp />
          </div>
        </div>
      )}
      {results.length > 0 ? (
        <div className={styles.scroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Aluno</th>
                <th scope="col">Situação</th>
                <th scope="col">Acertos</th>
                <td />
              </tr>
            </thead>
            <tbody>
              {results.map(({ student, attempt: a, status }) => {
                const href = `/professor/matriz-curricular/avaliacoes/${group.id}/${term}/${student.id}`;
                return (
                  <tr key={student.id}>
                    <th scope="row">
                      <Link prefetch={false} href={href}>
                        {student.name}
                      </Link>
                      {a?.variant === "R" && <small>Reposição</small>}
                    </th>
                    <td>
                      <span
                        className={styles.status}
                        data-status={a?.expired ? "expired" : a?.status}
                      >
                        {status}
                      </span>
                    </td>
                    <td className={styles.score}>
                      {a?.correct != null ? (
                        <>
                          {a.correct} <small>de {a.total}</small>
                        </>
                      ) : (
                        <span aria-label="Sem resultado">—</span>
                      )}
                    </td>
                    <td className={styles.rowArrow} aria-hidden="true">
                      <Icon name="chevron" size={14} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={s.empty} role="status">
          {roster.length
            ? "Nenhum aluno encontrado com esses filtros."
            : "Nenhum aluno ativo nesta turma."}
        </p>
      )}
    </>
  );
}

const situationGuide = [
  [
    "Não publicada",
    "A avaliação deste bimestre ainda não foi publicada para a turma.",
  ],
  [
    "Sem aplicação",
    "A avaliação foi publicada, mas o aluno não tem uma tentativa vinculada.",
  ],
  [statusLabels.READY, "O aluno já pode iniciar a avaliação."],
  [statusLabels.ACTIVE, "O aluno iniciou a avaliação e ainda não entregou."],
  [
    statusLabels.PAUSED,
    "A tentativa está pausada e pode ser retomada dentro do prazo.",
  ],
  [
    "Prazo encerrado",
    "O prazo da tentativa terminou sem entrega. Esse aviso aparece junto à situação da tentativa.",
  ],
  [
    statusLabels.SUBMITTED,
    "O aluno entregou a avaliação e ela aguarda a revisão do professor.",
  ],
  [
    statusLabels.REVIEWED,
    "O professor concluiu a revisão e ainda pode liberar a devolutiva.",
  ],
  [
    statusLabels.RELEASED,
    "O professor liberou a orientação para o aluno consultar.",
  ],
];

function SituationHelp() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button
        type="button"
        className={styles.helpButton}
        aria-label="Entender as situações da avaliação"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Icon name="circle-question-mark" size={20} />
      </button>
      {open && (
        <ModalLayer
          className={styles.dialog}
          label="Situações da avaliação"
          dismiss={close}
        >
          <div className={styles.helpPanel}>
            <div className={s.between}>
              <h2>Situações da avaliação</h2>
              <button type="button" aria-label="Fechar" onClick={close}>
                <Icon name="close" size={16} />
              </button>
            </div>
            <dl className={styles.situationGuide}>
              {situationGuide.map(([label, description]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </ModalLayer>
      )}
    </>
  );
}

export function ExamDownload({
  forms,
  grade,
  term,
}: {
  forms: Forms;
  grade: number;
  term: number;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <button className={s.primary} type="button" onClick={() => setOpen(true)}>
        Baixar avaliação em PDF
      </button>
      {open && (
        <ModalLayer
          className={styles.dialog}
          label="Baixar avaliação em PDF"
          dismiss={() => {
            if (!busy) setOpen(false);
          }}
        >
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              const values = new FormData(event.currentTarget);
              const variant = values.get("variant") === "R" ? "R" : "A";
              const key = values.get("key") === "yes";
              setBusy(true);
              try {
                const { examBooklet } =
                  await import("@/lib/pilot/exam-booklet");
                const bytes = await examBooklet(
                  forms[variant],
                  grade,
                  term,
                  variant,
                  key,
                );
                const url = URL.createObjectURL(
                  new Blob([new Uint8Array(bytes)], {
                    type: "application/pdf",
                  }),
                );
                const link = document.createElement("a");
                link.href = url;
                link.download = `avaliacao-${grade}ano-b${term}-${variant}-${key ? "com" : "sem"}-gabarito.pdf`;
                link.click();
                window.setTimeout(() => URL.revokeObjectURL(url), 30000);
                setOpen(false);
              } catch {
                toast.error("Não foi possível gerar o PDF. Tente novamente.");
              } finally {
                setBusy(false);
              }
            }}
          >
            <div className={s.between}>
              <h2>Baixar avaliação em PDF</h2>
              <button
                type="button"
                aria-label="Fechar"
                disabled={busy}
                onClick={() => setOpen(false)}
              >
                <Icon name="close" size={16} />
              </button>
            </div>
            <p>
              {grade}º ano · {term}º bimestre
            </p>
            <label>
              Aplicação
              <select name="variant">
                <option value="A">Aplicação inicial</option>
                <option value="R">Reposição</option>
              </select>
            </label>
            <label>
              Versão do caderno
              <select name="key">
                <option value="no">Sem gabarito · para o aluno</option>
                <option value="yes">Com gabarito · para correção</option>
              </select>
            </label>
            <button className={s.primary} disabled={busy}>
              {busy ? "Gerando PDF…" : "Baixar PDF"}
            </button>
          </form>
        </ModalLayer>
      )}
    </>
  );
}
