"use client";

import { useState } from "react";
import {
  dimensions,
  scoreAnswer,
  type Assessment,
  type Answers,
  type Option,
} from "../../_lib/assessment";
import { useBrowserClock } from "../../_lib/assessment-store";
import { Dialog, Notice, QuestionImage } from "./common";
import styles from "./assessments.module.css";

export function StudentPreview({
  item,
  close,
}: {
  item: Assessment;
  close: () => void;
}) {
  const [started, start] = useState<number | null>(null);
  const [position, setPosition] = useState(0);
  const [entries, setEntries] = useState<Record<string, Answers>>({});
  const [selection, select] = useState<Answers>({});
  const now = useBrowserClock(1000);
  const limit = Number(item.duration) * 60;
  const remaining =
    started === null || now === null
      ? limit
      : Math.min(
          limit,
          Math.max(0, Math.ceil((started + limit * 1000 - now) / 1000)),
        );
  const expired = started !== null && remaining === 0;
  const question = item.questions[position];
  const probing = Boolean(question?.probes && entries[question.id]?.main);

  function next() {
    select({});
    setPosition(position + 1);
  }
  function deadlinePassed() {
    return started !== null && Date.now() >= started + limit * 1000;
  }
  function confirmMain() {
    if (!selection.main || deadlinePassed()) return;
    setEntries({ ...entries, [question.id]: { main: selection.main } });
    if (question.probes) select({});
    else next();
  }
  function confirmProbes() {
    if (deadlinePassed() || dimensions.some(({ key }) => !selection[key]))
      return;
    setEntries({
      ...entries,
      [question.id]: { ...entries[question.id], ...selection },
    });
    next();
  }

  return (
    <Dialog title="Prévia como aluno" close={close} reading>
      {started === null ? (
        <>
          <Notice>
            Esta é uma simulação. Suas respostas não contam como entregas e não
            alteram o relatório das escolas.
          </Notice>
          <p>
            {item.questions.length} questões · {item.duration} minutos. Nas
            questões com sondagem, confirme a resposta e depois responda sobre
            os caminhos de resolução.
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              className="sec-button primary"
              onClick={() => start(Date.now())}
            >
              Iniciar prévia
            </button>
          </div>
        </>
      ) : !question || expired ? (
        <PreviewResult item={item} entries={entries} expired={expired} />
      ) : (
        <>
          <div className={styles.previewProgress}>
            <strong>
              Questão {position + 1} de {item.questions.length}
            </strong>
            <span aria-label="Tempo restante">
              {Math.floor(remaining / 60)}:
              {String(remaining % 60).padStart(2, "0")}
            </span>
          </div>
          {question.image && <QuestionImage image={question.image} />}
          {probing && question.probes ? (
            <>
              <p className={styles.reference}>{question.prompt}</p>
              {dimensions.map(({ key, label }) => (
                <Choices
                  key={key}
                  name={key}
                  title={label + " · " + question.probes![key].prompt}
                  options={question.probes![key].options}
                  selected={selection[key]}
                  choose={(value) =>
                    select((previous) => ({ ...previous, [key]: value }))
                  }
                />
              ))}
              <div className={styles.actions}>
                <button
                  type="button"
                  className="sec-button primary"
                  disabled={dimensions.some(({ key }) => !selection[key])}
                  onClick={confirmProbes}
                >
                  {position + 1 === item.questions.length
                    ? "Concluir prévia"
                    : "Confirmar sondagem"}
                </button>
              </div>
            </>
          ) : (
            <>
              <Choices
                key={question.id}
                name="main"
                title={question.prompt}
                options={question.options}
                selected={selection.main}
                choose={(value) => select({ main: value })}
              />
              <div className={styles.actions}>
                <button
                  type="button"
                  className="sec-button primary"
                  disabled={!selection.main}
                  onClick={confirmMain}
                >
                  {!question.probes && position + 1 === item.questions.length
                    ? "Concluir prévia"
                    : "Confirmar resposta"}
                </button>
              </div>
            </>
          )}
        </>
      )}
    </Dialog>
  );
}

function Choices({
  name,
  title,
  options,
  selected,
  choose,
}: {
  name: string;
  title: string;
  options: Option[];
  selected?: string;
  choose: (id: string) => void;
}) {
  return (
    <fieldset className={styles.choices}>
      <legend>{title}</legend>
      {options.map((option) => (
        <label key={option.id} className={styles.checkbox}>
          <input
            type="radio"
            name={`preview-${name}`}
            checked={selected === option.id}
            onChange={() => choose(option.id)}
          />
          <span>{option.text}</span>
        </label>
      ))}
    </fieldset>
  );
}

function PreviewResult({
  item,
  entries,
  expired,
}: {
  item: Assessment;
  entries: Record<string, Answers>;
  expired: boolean;
}) {
  const scores = item.questions.map((question, index) => ({
    question,
    index,
    result: scoreAnswer(question, entries[question.id] ?? {}),
  }));
  const total = scores.filter(({ result }) => result.correct !== null).length;
  const correct = scores.filter(({ result }) => result.correct === true).length;
  return (
    <div className={styles.previewResult}>
      <h3>{expired ? "Tempo da prévia encerrado" : "Prévia concluída"}</h3>
      <p>
        {correct} de {total} respostas confirmadas corretas ·{" "}
        {item.questions.length - total} sem confirmação.
      </p>
      <Notice>
        Os níveis abaixo refletem as alternativas configuradas para a simulação.
        O diagnóstico oficial do piloto segue a revisão docente.
      </Notice>
      <ul className={styles.levelResults}>
        {scores
          .filter(({ question }) => question.probes)
          .map(({ question, index, result }) => (
            <li key={question.id}>
              <strong>
                Questão {index + 1}
                {question.skill && ` · ${question.skill}`}
              </strong>
              <span>
                Eficiência ·{" "}
                {result.efficiency
                  ? `Nível ${result.efficiency}`
                  : "Sem resposta"}
              </span>
              <span>
                Flexibilidade ·{" "}
                {result.flexibility
                  ? `Nível ${result.flexibility}`
                  : "Sem resposta"}
              </span>
            </li>
          ))}
      </ul>
    </div>
  );
}
