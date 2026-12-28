import type { VidaBeat, VidaStage } from "../vida-matematica";
import type { Grade } from "./forms";

type Task = [
  code: string,
  story: string,
  prompt: string,
  options: string[],
  correct: number,
  hint: string,
  item?: string,
];
type Chapter = VidaStage & {
  grade: Grade;
  term: number;
  targets: Record<string, string>;
};
function chapter(
  grade: Grade,
  term: number,
  title: string,
  location: string,
  background: string,
  intro: string,
  ending: string,
  tasks: Task[],
): Chapter {
  const id = "trilha-v1-" + grade + "-b" + term;
  const targets: Record<string, string> = {};
  const beats: VidaBeat[] = [
    { type: "dialogue", speaker: "narrador", text: intro, pose: "surpreso" },
  ];
  for (const [
    i,
    [skill, text, prompt, options, correct, hint, item],
  ] of tasks.entries()) {
    const key = id + "-" + (i + 1);
    targets[key] = "EF0" + skill[0] + "MA" + skill.slice(1);
    beats.push({
      type: "challenge",
      id: key,
      speaker: "protagonista",
      pose: i % 2 ? "pensando" : "apontando",
      text,
      prompt,
      options,
      correct,
      hint,
      item,
      explanation: options[correct] + ". " + hint,
    });
  }
  beats.push({
    type: "dialogue",
    speaker: "protagonista",
    text: ending,
    pose: "comemorando",
  });
  return {
    id,
    grade,
    term,
    title,
    description: intro,
    location,
    scenes: [
      {
        id,
        title: location,
        subtitle: title,
        background: background + ".webp",
      },
    ],
    beats,
    targets,
    xp: 50,
    badge: [
      "Olhar atento",
      "Boas escolhas",
      "Mestre das ideias",
      "Equipe nota dez",
    ][term - 1],
    summary: ending,
  };
}
export const chapters: Record<Grade, Chapter[]> = {
  2: [
    chapter(
      2,
      1,
      "A banca das frutas",
      "Feira do bairro",
      "feira-cenario",
      "A turma vai preparar uma salada de frutas. Vamos buscar as encomendas de Dona Rosa?",
      "As frutas chegaram à escola e a salada ficou deliciosa!",
      [
        [
          "212",
          "Estou de frente para as barracas. Vejo pão, frutas e flores, nessa ordem, da esquerda para a direita.",
          "O que fica entre o pão e as flores?",
          ["Flores", "Frutas", "Pão"],
          1,
          "Procure a barraca do meio.",
          "bananas",
        ],
        [
          "119",
          "O cacho de bananas custa cinco reais.",
          "Qual nota paga o valor exato?",
          ["R$ 2", "R$ 10", "R$ 5"],
          2,
          "Procure o número cinco na nota.",
          "bananas",
        ],
        [
          "206",
          "Já peguei 8 maçãs. Dona Rosa colocou mais 7 na cesta.",
          "Quantas maçãs vamos levar?",
          ["15", "14", "16"],
          0,
          "Complete 10 com duas das sete e junte o que sobrar.",
          "macas",
        ],
        [
          "222",
          "A placa mostra os pedidos de hoje. Maçãs 15, bananas 9 e peras 6.",
          "Qual fruta teve mais pedidos?",
          ["Pera", "Maçã", "Banana"],
          1,
          "Compare as três quantidades.",
          "macas",
        ],
      ],
    ),
    chapter(
      2,
      2,
      "A lojinha da escola",
      "Sala de aula",
      "compra-sala-aula",
      "A lojinha abre hoje! A professora precisa de ajuda para receber os primeiros clientes.",
      "Tudo medido, trocado e organizado. Já podemos atender a turma!",
      [
        [
          "219",
          "A loja abre às 9 horas. Agora são 7 horas.",
          "Quanto tempo falta?",
          ["1 hora", "3 horas", "2 horas"],
          2,
          "Conte os passos no relógio de 7 até 9.",
        ],
        [
          "216",
          "Vamos fazer uma faixa para a mesa.",
          "Qual objeto mede o comprimento da faixa?",
          ["Fita métrica", "Balança", "Relógio"],
          0,
          "Precisamos de um instrumento com marcas de comprimento.",
          "corda-rolo",
        ],
        [
          "220",
          "O pacote de lápis custa dois reais.",
          "Qual grupo de moedas paga certinho?",
          ["R$ 1 e 50 centavos", "R$ 1 e R$ 1", "Três moedas de R$ 1"],
          1,
          "Junte duas moedas de um real.",
          "pacote-lapis",
        ],
        [
          "220",
          "Acabaram as moedas de um real. Só temos moedas de 50 centavos.",
          "Quantas usamos para pagar dois reais?",
          ["2", "3", "4"],
          2,
          "Duas moedas de 50 centavos formam um real.",
        ],
      ],
    ),
    chapter(
      2,
      3,
      "O mural de coleções",
      "Oficina da escola",
      "horta-oficina-cartazes",
      "A escola vai expor as coleções da turma. Vamos organizar o mural?",
      "A exposição está pronta. Cada coleção ganhou seu lugar!",
      [
        [
          "204",
          "Temos uma caixa de 100 tampinhas, dois saquinhos de 10 e mais 6 soltas.",
          "Quantas tampinhas temos?",
          ["162", "126", "106"],
          1,
          "Junte uma centena, duas dezenas e seis unidades.",
        ],
        [
          "211",
          "Na borda, repito a ordem sol, lua, estrela. Já colei sol e lua.",
          "O que colo agora?",
          ["Estrela", "Lua", "Sol"],
          0,
          "Volte ao começo do trio.",
          "bandeirinha",
        ],
        [
          "216",
          "A régua começa no zero. O papel vai da marca 3 até a marca 12.",
          "Qual o comprimento do papel?",
          ["12 cm", "15 cm", "9 cm"],
          2,
          "Conte os intervalos entre as duas marcas.",
        ],
        [
          "220",
          "Uma fita custa R$ 8 e a outra custa R$ 5.",
          "Quanto economizo escolhendo a mais barata?",
          ["R$ 2", "R$ 3", "R$ 5"],
          1,
          "Conte quanto falta de cinco até oito.",
        ],
      ],
    ),
    chapter(
      2,
      4,
      "As bandejas do lanche",
      "Festa no parque",
      "horta-praca-pronta",
      "As equipes estão chegando para a festa. Vamos dividir o lanche?",
      "Todos receberam sua parte. Agora é hora de brincar!",
      [
        [
          "207",
          "Montei três bandejas com quatro frutas em cada uma.",
          "Quantas frutas usei?",
          ["7", "12", "16"],
          1,
          "Some 4 mais 4 mais 4.",
          "macas",
        ],
        [
          "208",
          "Vou dividir as 12 frutas igualmente entre três equipes.",
          "Quantas frutas recebe cada equipe?",
          ["4", "6", "3"],
          0,
          "Distribua uma fruta por vez a cada equipe.",
          "macas",
        ],
        [
          "217",
          "Temos três jarras cheias. Cada uma tem a capacidade escrita nela.",
          "Qual tem mais suco?",
          ["500 mL", "1 L", "2 L"],
          2,
          "Um litro tem mil mililitros.",
        ],
        [
          "222",
          "Na votação, 8 crianças escolheram laranja e 5 escolheram caju.",
          "Quantos votos a mais teve a laranja?",
          ["13", "3", "5"],
          1,
          "Forme pares de votos e conte os que sobraram.",
        ],
      ],
    ),
  ],
  5: [
    chapter(
      5,
      1,
      "A feira e a entrega",
      "Feira do bairro",
      "feira-cenario",
      "A turma reservou R$ 30 para o lanche. Confira a compra e leve tudo à escola no horário.",
      "O troco confere e chegamos antes do recreio!",
      [
        [
          "406",
          "Quatro maçãs custam R$ 3 cada uma.",
          "Quanto custa o grupo?",
          ["R$ 7", "R$ 12", "R$ 16"],
          1,
          "Multiplique a quantidade pelo preço unitário.",
          "macas",
        ],
        [
          "403",
          "As maçãs custam R$ 12, as bananas R$ 8 e o pão R$ 6.",
          "Qual é o total?",
          ["R$ 20", "R$ 24", "R$ 26"],
          2,
          "Some primeiro as frutas, depois o pão.",
          "pao",
        ],
        [
          "425",
          "Paguei R$ 30 por uma compra de R$ 26.",
          "Que troco devo receber?",
          ["Duas notas de R$ 2", "Uma nota de R$ 5", "Três moedas de R$ 1"],
          0,
          "Complete o valor da compra até chegar a 30.",
        ],
        [
          "416",
          "No mapa a escola está duas ruas a leste e uma ao norte da feira. Norte fica para cima.",
          "Qual caminho seguir?",
          [
            "Duas à esquerda e subir",
            "Duas à direita e subir",
            "Duas à direita e descer",
          ],
          1,
          "Leste fica à direita neste mapa.",
        ],
        [
          "519",
          "Saí às 8h25. A caminhada dura 45 minutos.",
          "Quando chegarei?",
          ["8h55", "9h05", "9h10"],
          2,
          "Some 35 minutos para chegar às 9h e depois o restante.",
        ],
      ],
    ),
    chapter(
      5,
      2,
      "A padaria e as embalagens",
      "Padaria da Bia",
      "padaria-forno",
      "Dona Bia precisa organizar uma encomenda e combinar os novos kits.",
      "As caixas foram entregues e Dona Bia já anotou as combinações!",
      [
        [
          "508",
          "Há 18 pães e cada forma comporta 6.",
          "Quantas formas preciso encher?",
          ["3", "6", "12"],
          0,
          "Descubra quantos grupos de 6 cabem em 18.",
          "pao-queijo",
        ],
        [
          "509",
          "Posso escolher um de dois sabores e uma de três embalagens.",
          "Quantos kits diferentes posso montar?",
          ["5", "6", "9"],
          1,
          "Combine cada sabor com todas as embalagens.",
          "caixa-entrega",
        ],
        [
          "516",
          "Para montar uma caixa cúbica preciso recortar suas faces em papel.",
          "Que conjunto de faces devo usar?",
          ["4 triângulos", "5 quadrados", "6 quadrados iguais"],
          2,
          "Conte as faces de um dado.",
          "caixa-entrega",
        ],
        [
          "503",
          "Separamos 6 dos 18 pães para o primeiro cliente.",
          "Qual fração do pedido isso representa?",
          ["1/3", "1/2", "1/6"],
          0,
          "Compare um grupo de seis com o total de grupos.",
          "pao",
        ],
      ],
    ),
    chapter(
      5,
      3,
      "A horta e o desconto",
      "Horta da praça",
      "horta-praca-vazia",
      "A turma ganhou um espaço na praça. Vamos cercar a horta e comprar mudas com desconto.",
      "A horta ficou maior sem gastar mais cerca. As primeiras mudas já estão plantadas!",
      [
        [
          "519",
          "O primeiro canteiro mede 5 por 3 metros.",
          "Quantos metros de cerca serão necessários?",
          ["15 m", "16 m", "8 m"],
          1,
          "Some os comprimentos dos quatro lados.",
          "corda-rolo",
        ],
        [
          "520",
          "Os canteiros de 5 por 3 m e 6 por 2 m usam a mesma cerca de 16 m.",
          "Qual tem mais área?",
          ["O de 6 por 2", "Os dois são iguais", "O de 5 por 3"],
          2,
          "Compare 15 metros quadrados com 12 metros quadrados.",
          "muda",
        ],
        [
          "506",
          "O viveiro oferece 25% de desconto em R$ 40.",
          "Qual é o desconto?",
          ["R$ 10", "R$ 15", "R$ 20"],
          0,
          "Calcule metade da metade do preço.",
          "muda",
        ],
        [
          "504",
          "Vamos plantar flores em 2 das 6 faixas iguais do canteiro.",
          "Que parte receberá flores?",
          ["1/6", "1/3", "1/2"],
          1,
          "Divida as duas partes da fração por dois.",
          "muda",
        ],
      ],
    ),
    chapter(
      5,
      4,
      "A mostra de projetos",
      "Mostra escolar",
      "horta-sala-projetos",
      "Nossa turma vai montar as bancadas da mostra. Precisamos localizar, empilhar e repartir.",
      "A mostra foi um sucesso! As equipes já podem apresentar os resultados.",
      [
        [
          "515",
          "No mapa, saia de (1, 2) e ande três casas à direita e uma para cima.",
          "Em que ponto está a bancada?",
          ["(3, 4)", "(4, 1)", "(4, 3)"],
          2,
          "Aumente a primeira coordenada em três e a segunda em um.",
        ],
        [
          "521",
          "A maquete tem quatro camadas com seis cubos iguais por camada.",
          "Qual é o volume em cubos unitários?",
          ["24", "18", "10"],
          0,
          "Multiplique o volume de uma camada pelo número de camadas.",
          "caixa-entrega-escola",
        ],
        [
          "513",
          "A oficina de robótica recebe o dobro das fichas de arte. Há 36 no total.",
          "Quantas fichas vão para a arte?",
          ["18", "12", "24"],
          1,
          "Conte uma parte para arte e duas para robótica.",
        ],
        [
          "524",
          "A pesquisa indica 42 visitas pela manhã e 57 à tarde.",
          "Qual a diferença entre os turnos?",
          ["13", "99", "15"],
          2,
          "Calcule quantas visitas faltam de 42 até 57.",
        ],
      ],
    ),
  ],
};

export function matchesChapter(
  chapter: Chapter,
  code: string,
  item: { code: string; month: number; grade: number; term: number },
) {
  if (
    item.grade !== chapter.grade ||
    item.term !== chapter.term ||
    item.code !== code
  )
    return false;
  // Havendo duas ocorrências, usar a do mês que trabalha a tarefa proposta.
  const month: Record<string, number> = {
    "24EF02MA17": 2,
    "24EF02MA22": 2,
    "53EF05MA19": 1,
    "54EF05MA21": 2,
    "54EF05MA24": 1,
  };
  const expected = month[String(chapter.grade) + chapter.term + code];
  return !expected || item.month === expected;
}

// Representações dos dados do enunciado. A pista continua reservada à segunda tentativa.
export const taskVisuals: Record<string, string> = {
  "trilha-v1-2-b1-1": "row:Pão|Frutas|Flores",
  "trilha-v1-2-b1-3": "dots:8,7",
  "trilha-v1-2-b1-4": "bars:Maçãs,15|Bananas,9|Peras,6",
  "trilha-v1-2-b2-1": "row:7h|8h|9h|10h",
  "trilha-v1-2-b2-4": "row:50 centavos|50 centavos",
  "trilha-v1-2-b3-1": "row:100|10|10|6",
  "trilha-v1-2-b3-2": "row:Sol|Lua|Estrela|Sol|Lua|?",
  "trilha-v1-2-b3-3": "row:3|4|5|6|7|8|9|10|11|12",
  "trilha-v1-2-b4-1": "dots:4,4,4",
  "trilha-v1-2-b4-4": "bars:Laranja,8|Caju,5",
  "trilha-v1-5-b1-2": "table:Maçãs,R$ 12|Bananas,R$ 8|Pão,R$ 6",
  "trilha-v1-5-b2-3": "row:Frente|Trás|Topo|Base|Lados",
  "trilha-v1-5-b3-2": "row:5 m × 3 m|6 m × 2 m",
  "trilha-v1-5-b4-4": "bars:Manhã,42|Tarde,57",
};
