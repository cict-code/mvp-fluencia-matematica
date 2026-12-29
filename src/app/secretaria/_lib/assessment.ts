import { grades, schools, type Grade, type School } from "./data";

export const assessmentPath = "/secretaria/avaliacoes";
export const minimumProbes = 4;
export const maxImageBytes = 5 * 1024 * 1024;
export const imageTypes = ["image/png", "image/jpeg", "image/webp"];
export const cycles = [
  { id: "diagnostica", label: "Diagnóstica", when: "Início do ano letivo" },
  { id: "b1", label: "1º bimestre", when: "Fim do 1º bimestre" },
  { id: "b2", label: "2º bimestre", when: "Fim do 2º bimestre" },
  { id: "b3", label: "3º bimestre", when: "Fim do 3º bimestre" },
  { id: "b4", label: "4º bimestre", when: "Fim do 4º bimestre" },
  { id: "extra", label: "Aplicação extra", when: "Janela complementar" },
] as const;
export const dimensions = [
  {
    key: "efficiency",
    label: "Eficiência",
    placeholder: "Qual caminho resolve o problema com menos etapas?",
  },
  {
    key: "flexibility",
    label: "Flexibilidade",
    placeholder: "Qual outro caminho também resolve o problema?",
  },
] as const;
export type Dimension = (typeof dimensions)[number]["key"];
export type Cycle = (typeof cycles)[number]["id"];
export type Level = 1 | 2 | 3 | 4;
export const levels: readonly Level[] = [1, 2, 3, 4];
export type Option = { id: string; text: string };
export type Probe = { prompt: string; options: (Option & { level: Level })[] };
export type Question = {
  id: string;
  prompt: string;
  source: string;
  skill: string;
  image: { file: Blob; name: string; description: string } | null;
  options: Option[];
  correctId: string;
  probes: Record<Dimension, Probe> | null;
};
export type SchoolResult = {
  schoolId: School["id"];
  eligible: number;
  delivered: number;
  correct: number;
};
export type Assessment = {
  id: string;
  revision: number;
  title: string;
  cycle: Cycle;
  year: number | "";
  grade: Grade;
  schoolIds: School["id"][];
  opensAt: string;
  closesAt: string;
  duration: number | "";
  questions: Question[];
  publishedAt: number | null;
  updatedAt: number;
  results: SchoolResult[] | null;
};

export const statusLabels = {
  draft: "Rascunho",
  scheduled: "Agendada",
  open: "Aberta",
  closed: "Encerrada",
};
export type AssessmentStatus = keyof typeof statusLabels;
export const newOption = (): Option => ({ id: crypto.randomUUID(), text: "" });

export function newQuestion(): Question {
  return {
    id: crypto.randomUUID(),
    prompt: "",
    source: "",
    skill: "",
    image: null,
    options: Array.from({ length: 4 }, newOption),
    correctId: "",
    probes: null,
  };
}
export function newProbes(): NonNullable<Question["probes"]> {
  const blank = (): Probe => ({
    prompt: "",
    options: levels.map((level) => ({ ...newOption(), level })),
  });
  return { efficiency: blank(), flexibility: blank() };
}
export function newAssessment(now = new Date()): Assessment {
  return {
    id: crypto.randomUUID(),
    revision: 0,
    title: "",
    cycle: "diagnostica",
    grade: 2,
    year: Number(
      new Intl.DateTimeFormat("pt-BR", {
        year: "numeric",
        timeZone: "America/Fortaleza",
      }).format(now),
    ),
    schoolIds: schools.map((school) => school.id),
    opensAt: "",
    closesAt: "",
    duration: "",
    questions: [newQuestion()],
    publishedAt: null,
    updatedAt: now.getTime(),
    results: null,
  };
}
export const cycleLabel = (cycle: Cycle) =>
  cycles.find((item) => item.id === cycle)?.label ?? "";
export const probeCount = (questions: Question[]) =>
  questions.filter((item) => item.probes).length;
export const reportUrl = (id: string) =>
  `${assessmentPath}/relatorio?id=${encodeURIComponent(id)}`;
export const editorUrl = (id: string) =>
  `${assessmentPath}/nova?id=${encodeURIComponent(id)}`;
export const displayTitle = (assessment: Assessment) =>
  assessment.title.trim() || "Avaliação sem título";

export function scheduleTime(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return NaN;
  const timestamp = Date.parse(`${value}-03:00`);
  if (!Number.isFinite(timestamp)) return NaN;
  return new Date(timestamp - 3 * 3600000).toISOString().slice(0, 16) === value
    ? timestamp
    : NaN;
}
export function assessmentStatus(
  item: Assessment,
  clock: number,
): AssessmentStatus {
  if (item.publishedAt === null) return "draft";
  if (clock < scheduleTime(item.opensAt)) return "scheduled";
  return clock < scheduleTime(item.closesAt) ? "open" : "closed";
}
const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Fortaleza",
});
export function scheduleLabel(value: string) {
  const timestamp = scheduleTime(value);
  return Number.isFinite(timestamp)
    ? dateFormat.format(timestamp)
    : "A definir";
}

export type Issue = { message: string; questionId?: string };
const hasDistinctOptions = (options: Option[]) =>
  options.length >= 2 &&
  options.every((option) => option.text.trim()) &&
  new Set(
    options.map((option) => option.text.trim().toLocaleLowerCase("pt-BR")),
  ).size === options.length;

export function checkSchedule(item: Assessment): Issue[] {
  const issues: Issue[] = [];
  if (!item.title.trim())
    issues.push({ message: "Informe o título da avaliação." });
  if (
    typeof item.year !== "number" ||
    !Number.isInteger(item.year) ||
    item.year < 2000 ||
    item.year > 9999
  )
    issues.push({ message: "Informe um ano letivo com quatro dígitos." });
  if (!grades.includes(item.grade))
    issues.push({ message: "Selecione um ano escolar." });
  if (!item.schoolIds.length)
    issues.push({ message: "Selecione pelo menos uma escola." });
  const opens = scheduleTime(item.opensAt);
  const closes = scheduleTime(item.closesAt);
  const duration = Number(item.duration);
  if (!Number.isFinite(opens) || !Number.isFinite(closes)) {
    issues.push({ message: "Preencha a abertura e o fechamento." });
  } else if (opens >= closes) {
    issues.push({ message: "O fechamento precisa ser posterior à abertura." });
  } else if (duration > (closes - opens) / 60000) {
    issues.push({
      message: "A duração precisa caber dentro da janela de aplicação.",
    });
  }
  if (!Number.isInteger(duration) || duration <= 0)
    issues.push({
      message: "Informe a duração em minutos inteiros, acima de zero.",
    });
  return issues;
}

export function checkQuestions(questions: Question[]): Issue[] {
  const issues: Issue[] = [];
  const missing = minimumProbes - probeCount(questions);
  if (missing > 0)
    issues.push({
      message: `Selecione pelo menos ${minimumProbes} questões para sondagem. Faltam ${missing}.`,
    });
  questions.forEach((question, index) => {
    const add = (message: string) =>
      issues.push({
        questionId: question.id,
        message: `Questão ${index + 1} · ${message}`,
      });
    if (!question.prompt.trim()) add("Preencha o enunciado.");
    if (!hasDistinctOptions(question.options))
      add("Preencha pelo menos duas alternativas diferentes.");
    if (
      !question.options.some(
        (option) => option.id === question.correctId && option.text.trim(),
      )
    )
      add("Marque a resposta correta.");
    if (question.image && !question.image.description.trim())
      add("Descreva a imagem para quem usa leitor de tela.");
    if (!question.probes) return;
    for (const { key, label } of dimensions) {
      const probe = question.probes[key];
      if (
        !probe.prompt.trim() ||
        !hasDistinctOptions(probe.options) ||
        probe.options.some((option) => !levels.includes(option.level))
      )
        add(
          `Complete a pergunta de ${label.toLowerCase()}, com duas ou mais opções diferentes e seus níveis.`,
        );
    }
  });
  return issues;
}

export type Answers = { main?: string } & Partial<Record<Dimension, string>>;
export function scoreAnswer(question: Question, answers: Answers) {
  const levelFor = (key: Dimension) =>
    question.probes?.[key].options.find((option) => option.id === answers[key])
      ?.level;
  return {
    correct: answers.main ? question.correctId === answers.main : null,
    efficiency: levelFor("efficiency"),
    flexibility: levelFor("flexibility"),
  };
}
