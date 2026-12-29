import { enrollmentFor, schools } from "./data";
import {
  levels,
  scheduleTime,
  type Assessment,
  type Cycle,
  type Probe,
  type Question,
  type SchoolResult,
} from "./assessment";

export function fakeSchoolResults(assessment: Assessment): SchoolResult[] {
  const seed = Array.from(assessment.id).reduce(
    (sum, character) => sum + character.charCodeAt(0),
    0,
  );
  return assessment.schoolIds.map((schoolId, position) => {
    const eligible = enrollmentFor(schoolId, assessment.grade);
    const reach = (seed + 13 * position) % 10;
    const delivered =
      reach < 2 ? 0 : Math.round(eligible * (0.45 + 0.06 * reach));
    const correct = Math.round(
      delivered *
        assessment.questions.length *
        (0.53 + ((seed + position * 7) % 27) * 0.01),
    );
    return { schoolId, eligible, delivered, correct };
  });
}

function sampleProbe(prompt: string, responses: string[]): Probe {
  return {
    prompt,
    options: levels.map((level) => ({
      id: String(level),
      level,
      text: responses[level - 1],
    })),
  };
}

function sumQuestion(
  index: number,
  left: number,
  right: number,
  context: string,
  unit: string,
): Question {
  const total = left + right;
  return {
    id: `q${index}`,
    prompt: `${context} Havia ${left} ${unit} e chegaram mais ${right}. Quantos há ao todo?`,
    source: "Exemplo fictício elaborado para a demonstração.",
    skill: "EF02MA06",
    image: null,
    options: [total - 1, total, total + 1, left].map((number, order) => ({
      id: String(order),
      text: String(number),
    })),
    correctId: "1",
    probes: {
      efficiency: sampleProbe(
        "Qual caminho você usou para juntar essas quantidades?",
        [
          "Contei todos os objetos, com ajuda para manter a contagem.",
          `Comecei em ${left} e fui contando uma unidade por vez.`,
          "Separei as dezenas e as unidades e somei as partes.",
          "Reorganizei as parcelas para chegar a uma soma conhecida e conferi o resultado.",
        ],
      ),
      flexibility: sampleProbe(
        "O que você conseguiria mostrar usando outro caminho?",
        [
          "Por enquanto, só consigo repetir meu primeiro caminho.",
          "Com uma dica, consigo representar a soma com objetos.",
          "Consigo mostrar a mesma soma com um desenho e com uma decomposição.",
          "Consigo explicar dois caminhos e dizer qual é mais prático para esses números.",
        ],
      ),
    },
  };
}

const examples: { cycle: Cycle; title: string; dates: [string, string] }[] = [
  {
    cycle: "diagnostica",
    title: "Avaliação diagnóstica de fluência",
    dates: ["2026-02-09", "2026-02-13"],
  },
  {
    cycle: "b1",
    title: "Fluência matemática · 1º bimestre",
    dates: ["2026-04-20", "2026-04-24"],
  },
  {
    cycle: "b2",
    title: "Fluência matemática · 2º bimestre",
    dates: ["2026-06-22", "2026-06-26"],
  },
  {
    cycle: "b3",
    title: "Fluência matemática · 3º bimestre",
    dates: ["2026-09-21", "2026-09-25"],
  },
  {
    cycle: "b4",
    title: "Fluência matemática · 4º bimestre",
    dates: ["2026-11-30", "2026-12-04"],
  },
];

export const assessmentsDemo = examples.map(
  ({ cycle, title, dates }, index): Assessment => {
    const opensAt = dates[0] + "T08:00";
    const closesAt = dates[1] + "T17:00";
    const item: Assessment = {
      id: `demo-2026-${cycle}`,
      revision: 1,
      title,
      cycle,
      year: 2026,
      grade: 2,
      schoolIds: schools.map((school) => school.id),
      opensAt,
      closesAt,
      duration: 30,
      questions: [
        sumQuestion(
          1,
          12 + index,
          8,
          "Na feira do bairro, uma banca organiza suas caixas.",
          "caixas",
        ),
        sumQuestion(
          2,
          24 + index,
          9,
          "A biblioteca está recebendo doações.",
          "livros",
        ),
        sumQuestion(
          3,
          31 + index,
          12,
          "A turma está juntando materiais para um mural.",
          "cartões",
        ),
        sumQuestion(
          4,
          18 + index,
          7,
          "Uma oficina está separando seus materiais.",
          "potes",
        ),
      ],
      publishedAt: scheduleTime(opensAt),
      updatedAt: scheduleTime(closesAt),
      results: null,
    };
    return { ...item, results: fakeSchoolResults(item) };
  },
);
