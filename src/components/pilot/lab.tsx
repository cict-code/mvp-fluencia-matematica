import { useRef, useState } from "react";
import {
  analyze,
  blueprint,
  defaults,
  example,
  levelNames,
  marks,
  ordered,
  version,
  type Sample,
} from "@/lib/pilot/analysis";
import type { PilotData } from "@/lib/pilot/server";
import type { Save } from "./matrix";
import s from "./pilot.module.css";

export function RatingGuide() {
  return (
    <details className={s.guide}>
      <summary>Como distinguir eficiência e flexibilidade?</summary>
      <p>
        <b>Eficiência</b> observa a execução. 1 • precisa de condução constante.
        2 • reinicia com frequência. 3 • executa com autonomia e agilidade. 4 •
        usa passos econômicos e adequados.
      </p>
      <p>
        <b>Flexibilidade</b> observa a escolha. 1 • demonstra um caminho mesmo
        com oportunidade acessível. 2 • varia com orientação. 3 • demonstra
        alternativas sozinho. 4 • compara e justifica a melhor.
      </p>
      <p>
        Tempo isolado ou estratégia declarada não bastam. Sem oportunidade,
        deixe a dimensão em branco. Narração e outros recursos de acesso não são
        pistas matemáticas.
      </p>
    </details>
  );
}
const fields = {
  attention: "Atenção até",
  developing: "Nível 2 a partir de",
  consolidated: "Nível 3 a partir de",
  advanced: "Nível 4 acima de",
};
const axisNames: Readonly<Record<string, string>> = {
  N: "Números",
  A: "Álgebra",
  G: "Geometria",
  M: "Grandezas e medidas",
  E: "Probabilidade e estatística",
};

function describePending(pending: string) {
  const prefix = "Falta cobrir ";
  if (!pending.startsWith(prefix)) return pending;
  const missingAxes = pending.slice(prefix.length).split(", ");
  return prefix + missingAxes.map((axis) => axisNames[axis] ?? axis).join(", ");
}

const actions = [
  "",
  "Investigue os obstáculos com outra representação.",
  "Proponha um segundo modo de resolver.",
  "Peça uma justificativa em outro contexto.",
  "Explore novos problemas e compare soluções.",
];
function Results({ sample }: { sample: Sample }) {
  const result = analyze(sample);
  const base = analyze({ ...sample, cuts: defaults });
  return (
    <div aria-live="polite">
      <h2>{result.summary}</h2>
      <div className={s.cards}>
        {(["p", "e", "f"] as const).map((key) => {
          const r = result[key];
          return (
            <article key={key}>
              <strong>
                {{ p: "Precisão", e: "Eficiência", f: "Flexibilidade" }[key]}
              </strong>
              <h3>
                {r.level
                  ? r.level + " · " + levelNames[r.level]
                  : describePending(r.pending)}
              </h3>
              {"correct" in r ? (
                <p>
                  {r.n
                    ? r.correct +
                      "/" +
                      r.n +
                      " acertos (" +
                      ((100 * r.correct) / r.n).toLocaleString("pt-BR", {
                        maximumFractionDigits: 1,
                      }) +
                      "%)"
                    : "Sem acertos mensuráveis"}{" "}
                  · cobertura {r.n}/{r.total}
                </p>
              ) : (
                <p>
                  {r.n}/4 observações
                  {r.n
                    ? " · ≥2 em " +
                      r.d2 +
                      " · ≥3 em " +
                      r.d3 +
                      " · 4 em " +
                      r.d4
                    : ""}
                </p>
              )}
              <small>
                Com os cortes iniciais ·{" "}
                {base[key].level
                  ? "nível " + base[key].level
                  : describePending(base[key].pending)}
              </small>
              {r.level && (
                <p>
                  {r.attention
                    ? "Priorize acesso e pré-requisitos."
                    : actions[r.level]}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
export function Lab({
  grade,
  save,
  busy,
  runs,
}: {
  grade: 2 | 5;
  save: Save;
  busy: boolean;
  runs: PilotData["runs"];
}) {
  const [sample, set] = useState<Sample>(() => example(grade));
  const id = useRef("");
  const form = blueprint(grade);
  const valid =
    ordered(sample.cuts) && Object.values(sample.cuts).every(Number.isInteger);
  function update(change: Partial<Sample>) {
    id.current = "";
    set({ ...sample, ...change });
  }
  return (
    <div className={s.lab}>
      <div className={s.between}>
        <div>
          <span className={s.kicker}>
            {version} · {grade}º ano
          </span>
          <p>
            Simulação fictícia do 1º bimestre. Sem vínculo com estudantes ou
            resultados oficiais.
          </p>
        </div>
        <button onClick={() => update(example(grade))}>
          Restaurar exemplo
        </button>
      </div>
      {valid ? (
        <Results sample={sample} />
      ) : (
        <p role="alert">
          Use quatro percentuais inteiros em ordem crescente, de 0 a 99.
        </p>
      )}
      <div className={s.box}>
        <div className={s.pad}>
          <h2>Cortes experimentais (%)</h2>
          <p>
            O primeiro valor sinaliza prioridade no nível 1. Para as rubricas,
            cada corte usa a proporção que atingiu pelo menos aquele nível.
          </p>
          <div className={s.grid}>
            {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => (
              <label key={k}>
                {fields[k]}
                <input
                  type="number"
                  min="0"
                  max="99"
                  value={Number.isNaN(sample.cuts[k]) ? "" : sample.cuts[k]}
                  onChange={(e) =>
                    update({
                      cuts: { ...sample.cuts, [k]: e.target.valueAsNumber },
                    })
                  }
                />
              </label>
            ))}
          </div>
        </div>
        <div className={s.record}>
          <h2>Primeiras respostas</h2>
          <p>
            Exigimos 80% de cobertura, ao menos 8 respostas independentes, todos
            os eixos previstos e os dois blocos. Omissões que podem mudar o
            nível exigem revisão.
          </p>
          <div className={s.grid}>
            {form.map((a, i) => (
              <label key={a.id}>
                {a.id} · {axisNames[a.axis] ?? a.axis}
                {a.family ? " · " + a.family : ""}
                <select
                  value={sample.answers[i]}
                  onChange={(e) =>
                    update({
                      answers: sample.answers.map((v, j) =>
                        i === j
                          ? (e.target.value as Sample["answers"][number])
                          : v,
                      ),
                    })
                  }
                >
                  {marks.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <label className={s.check}>
            <input
              type="checkbox"
              checked={sample.confirmed}
              onChange={(e) => update({ confirmed: e.target.checked })}
            />
            Em outra atividade, o aluno resolveu um problema parecido sem
            precisar de pista matemática.
          </label>
        </div>
        <div className={s.record}>
          <h2>Quatro sondagens</h2>
          <p>
            Cada dimensão precisa de três observações em dois blocos e duas
            famílias de tarefas.
          </p>
          <RatingGuide />
          {(["efficiency", "flexibility"] as const).map((k) => (
            <div className={s.grid} key={k}>
              {form
                .filter((f) => f.family)
                .map((a, i) => (
                  <label key={a.id}>
                    {k === "efficiency" ? "Eficiência" : "Flexibilidade"} ·{" "}
                    {a.id}
                    <select
                      value={sample[k][i] ?? ""}
                      onChange={(e) =>
                        update({
                          [k]: sample[k].map((v, j) =>
                            i === j ? Number(e.target.value) || null : v,
                          ),
                        })
                      }
                    >
                      <option value="">Não observada</option>
                      {[1, 2, 3, 4].map((v) => (
                        <option key={v} value={v}>
                          Nível {v}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
            </div>
          ))}
        </div>
        <div className={s.record}>
          <button
            disabled={!valid || busy}
            className={s.primary}
            onClick={async () => {
              id.current ||= crypto.randomUUID();
              await save({ kind: "simulation", id: id.current, sample });
            }}
          >
            Salvar simulação
          </button>
          <h3>Histórico pessoal</h3>
          <p>
            Exemplos deste ano escolar entre as 10 últimas simulações salvas.
          </p>
          <div className={s.row}>
            {runs
              .filter((r) => r.sample.grade === grade)
              .map((run) => (
                <button key={run.id} onClick={() => update(run.sample)}>
                  {run.createdAt.slice(0, 16).replace("T", " ")} UTC ·{" "}
                  {(Object.keys(fields) as (keyof typeof fields)[])
                    .map((k) => run.sample.cuts[k])
                    .join(" / ")}
                </button>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
