// Temas dos programas curriculares do 2º (F04) e do 5º ano (F07).
// A lista reúne grafias equivalentes usadas na matriz, como “Decimais” e “Números decimais”.
const commonTopics = [
  "Adição e subtração",
  "Figuras geométricas espaciais",
  "Figuras geométricas planas",
  "Localização e movimentação",
  "Medidas de capacidade",
  "Medidas de comprimento",
  "Medidas de massa",
  "Medidas de tempo",
  "Multiplicação e divisão",
  "Probabilidade",
  "Sistema de numeração decimal",
  "Sistema monetário",
];

const topicsByGrade: Record<number, string[]> = {
  2: [
    ...commonTopics,
    "Comparação de tabelas e gráficos",
    "Construção de sequências",
    "Descrição de padrões",
    "Pesquisa e representação",
    "Termos ausentes",
  ],
  5: [
    ...commonTopics,
    "Ampliação e redução",
    "Conservação da igualdade",
    "Expressões numéricas e sentenças matemáticas",
    "Frações",
    "Leitura, interpretação e síntese de dados",
    "Medidas de temperatura",
    "Números decimais",
    "Operações com números naturais",
    "Partilha desigual",
    "Perímetro e área",
    "Polígonos",
    "Porcentagem",
    "Proporção direta",
    "Simetria",
    "Volume",
  ],
};

for (const topics of Object.values(topicsByGrade)) {
  // A ordem do catálogo deve ser a mesma em todos os formulários.
  topics.sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function questionTopics(grade: number): readonly string[] {
  return topicsByGrade[grade] ?? [];
}
