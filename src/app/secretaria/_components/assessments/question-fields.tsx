"use client";
import { useState, type ChangeEvent } from "react";
import { SecIcon } from "../ui-icons";
import {
  dimensions,
  imageTypes,
  levels,
  maxImageBytes,
  newOption,
  newProbes,
  type Dimension,
  type Level,
  type Option,
  type Probe,
  type Question,
} from "../../_lib/assessment";
import { QuestionImage } from "./common";
import styles from "./assessments.module.css";

export function QuestionFields({
  question,
  number,
  total,
  onChange,
  onMove,
  onRemove,
  onImagePending,
}: {
  question: Question;
  number: number;
  total: number;
  onChange: (change: Partial<Question>) => void;
  onMove: (offset: -1 | 1) => void;
  onRemove: () => void;
  onImagePending: (pending: boolean) => void;
}) {
  function updateProbe(key: Dimension, probe: Probe) {
    if (question.probes)
      onChange({ probes: { ...question.probes, [key]: probe } });
  }
  return (
    <section className="sec-panel" aria-label={`Editar questão ${number}`}>
      <div className={styles.questionHead}>
        <div>
          <h2>Questão {number}</h2>
          <p>Questão objetiva com uma resposta correta.</p>
        </div>
        <div className={styles.questionActions}>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Mover questão para cima"
            title="Mover para cima"
            disabled={number === 1}
            onClick={() => onMove(-1)}
          >
            <SecIcon name="dropdown" className={styles.up} size={17} />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Mover questão para baixo"
            title="Mover para baixo"
            disabled={number === total}
            onClick={() => onMove(1)}
          >
            <SecIcon name="dropdown" size={17} />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Remover questão"
            title="Remover questão"
            disabled={total === 1}
            onClick={onRemove}
          >
            <SecIcon name="trash" size={17} />
          </button>
        </div>
      </div>
      <div className={styles.fieldStack}>
        <label>
          Enunciado
          <textarea
            rows={4}
            placeholder="Digite o que o aluno vai ler."
            value={question.prompt}
            onChange={(event) => onChange({ prompt: event.target.value })}
          />
        </label>
        <div className={styles.fieldGrid}>
          <label>
            Fonte <small>Opcional</small>
            <input
              type="text"
              placeholder="Material, página ou endereço da fonte"
              value={question.source}
              onChange={(event) => onChange({ source: event.target.value })}
            />
          </label>
          <label>
            Habilidade da BNCC <small>Opcional</small>
            <input
              type="text"
              placeholder="Ex.: EF02MA06"
              value={question.skill}
              onChange={(event) => onChange({ skill: event.target.value })}
            />
          </label>
        </div>
        <ImageField
          image={question.image}
          onPending={onImagePending}
          onChange={(image) => onChange({ image })}
        />
        <fieldset className={styles.options}>
          <legend>Alternativas</legend>
          <p>Selecione o gabarito no círculo ao lado da opção correta.</p>
          {question.options.map((option, index) => (
            <div className={styles.mainOption} key={option.id}>
              <input
                type="radio"
                name={`correct-${question.id}`}
                aria-label={`Correta · alternativa ${index + 1}`}
                checked={question.correctId === option.id}
                onChange={() => onChange({ correctId: option.id })}
              />
              <input
                aria-label={`Alternativa ${index + 1} da questão`}
                type="text"
                placeholder={`Alternativa ${index + 1}`}
                value={option.text}
                onChange={(event) =>
                  onChange({
                    options: updateText(
                      question.options,
                      option.id,
                      event.target.value,
                    ),
                  })
                }
              />
              <button
                type="button"
                className={styles.iconButton}
                aria-label={`Remover alternativa ${index + 1} da questão`}
                disabled={question.options.length <= 2}
                onClick={() =>
                  onChange({
                    options: question.options.filter(
                      (item) => item.id !== option.id,
                    ),
                    correctId:
                      question.correctId === option.id
                        ? ""
                        : question.correctId,
                  })
                }
              >
                <SecIcon name="close" size={16} />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="sec-button secondary"
            onClick={() =>
              onChange({ options: [...question.options, newOption()] })
            }
          >
            <SecIcon name="plus" size={16} /> Adicionar alternativa
          </button>
        </fieldset>
        <div className={styles.probeArea}>
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={question.probes !== null}
              onChange={(event) => {
                const enabled = event.target.checked;
                if (
                  !enabled &&
                  question.probes &&
                  Object.values(question.probes).some(
                    (probe) =>
                      probe.prompt ||
                      probe.options.some((option) => option.text),
                  ) &&
                  !window.confirm(
                    "Retirar esta sondagem e apagar as duas perguntas que você escreveu?",
                  )
                )
                  return;
                onChange({ probes: enabled ? newProbes() : null });
              }}
            />
            <span>
              <strong>Usar esta questão como sondagem</strong>
              <small>
                Depois da resposta principal, o aluno verá uma pergunta de
                eficiência e outra de flexibilidade.
              </small>
            </span>
          </label>
          {question.probes &&
            dimensions.map(({ key, label, placeholder }) => {
              const probe = question.probes![key];
              const title = label.toLowerCase();
              return (
                <fieldset className={styles.probe} key={key}>
                  <legend>{label}</legend>
                  <p>Defina um nível de 1 a 4 para cada alternativa.</p>
                  <label>
                    Pergunta de {title}
                    <textarea
                      rows={2}
                      placeholder={placeholder}
                      value={probe.prompt}
                      onChange={(event) =>
                        updateProbe(key, {
                          ...probe,
                          prompt: event.target.value,
                        })
                      }
                    />
                  </label>
                  {probe.options.map((option, index) => (
                    <div className={styles.probeOption} key={option.id}>
                      <input
                        type="text"
                        aria-label={`Alternativa ${index + 1} de ${title}`}
                        placeholder={`Alternativa ${index + 1}`}
                        value={option.text}
                        onChange={(event) =>
                          updateProbe(key, {
                            ...probe,
                            options: updateText(
                              probe.options,
                              option.id,
                              event.target.value,
                            ),
                          })
                        }
                      />
                      <select
                        aria-label={`Nível da alternativa ${index + 1} de ${title}`}
                        value={option.level}
                        onChange={(event) =>
                          updateProbe(key, {
                            ...probe,
                            options: probe.options.map((item) =>
                              item.id === option.id
                                ? {
                                    ...item,
                                    level: Number(event.target.value) as Level,
                                  }
                                : item,
                            ),
                          })
                        }
                      >
                        {levels.map((level) => (
                          <option key={level} value={level}>
                            Nível {level}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className={styles.iconButton}
                        aria-label={`Remover alternativa ${index + 1} de ${title}`}
                        disabled={probe.options.length <= 2}
                        onClick={() =>
                          updateProbe(key, {
                            ...probe,
                            options: probe.options.filter(
                              (item) => item.id !== option.id,
                            ),
                          })
                        }
                      >
                        <SecIcon name="close" size={16} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="sec-button secondary"
                    onClick={() =>
                      updateProbe(key, {
                        ...probe,
                        options: [
                          ...probe.options,
                          { ...newOption(), level: 1 },
                        ],
                      })
                    }
                  >
                    <SecIcon name="plus" size={16} /> Adicionar opção de {title}
                  </button>
                </fieldset>
              );
            })}
        </div>
      </div>
    </section>
  );
}

function updateText<T extends Option>(
  options: T[],
  id: string,
  text: string,
): T[] {
  return options.map((option) =>
    option.id === id ? { ...option, text } : option,
  );
}
function ImageField({
  image,
  onChange,
  onPending,
}: {
  image: Question["image"];
  onChange: (image: Question["image"]) => void;
  onPending: (pending: boolean) => void;
}) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    if (
      !imageTypes.includes(file.type) ||
      file.size === 0 ||
      file.size > maxImageBytes
    ) {
      setError("Escolha uma imagem JPEG, PNG ou WebP de até 5 MB.");
      return;
    }
    setLoading(true);
    onPending(true);
    try {
      const bitmap = await createImageBitmap(file);
      bitmap.close();
      onChange({ file, name: file.name, description: "" });
    } catch {
      setError("O navegador não conseguiu abrir esta imagem.");
    } finally {
      setLoading(false);
      onPending(false);
    }
  }
  return (
    <div className={styles.imageField}>
      <label className={styles.upload}>
        Imagem da questão <small>Opcional</small>
        <span className="sec-button secondary" aria-hidden="true">
          <SecIcon name="plus" size={16} />{" "}
          {image ? "Trocar imagem" : "Escolher imagem"}
        </span>
        <input
          className="sec-sr-only"
          aria-label="Imagem da questão"
          type="file"
          accept={imageTypes.join(",")}
          disabled={loading}
          onChange={(event) => void selectFile(event)}
        />
      </label>
      <p className={styles.hint}>
        JPEG, PNG ou WebP, até 5 MB. O arquivo fica neste navegador.
      </p>
      {loading && <p role="status">Preparando imagem…</p>}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {image && (
        <>
          <QuestionImage image={image} />
          <div className={styles.inline}>
            <small>{image.name}</small>
            <button
              type="button"
              className="sec-text-link"
              disabled={loading}
              onClick={() => {
                setError("");
                onChange(null);
              }}
            >
              Remover imagem
            </button>
          </div>
          <label>
            Descrição da imagem
            <input
              value={image.description}
              onChange={(event) =>
                onChange({ ...image, description: event.target.value })
              }
              placeholder="Descreva as informações visuais do problema."
            />
          </label>
        </>
      )}
    </div>
  );
}
