# Jogos, atividades e coleta de evidências

[Resumo](README.md) · [Trilhas](02-bimestres.md) · [Prova](04-avaliacao.md) · [Contrato técnico](07-arquitetura.md)

**Regra de projeto.** O aluno joga para aprender. O sistema registra a resposta confirmada e os passos matemáticos que a tarefa tornou observáveis. Só uma atividade desenhada para investigar uma estratégia pode sustentar uma conclusão sobre ela.

## O que mudar nos jogos existentes

| Experiência | O que já existe no repositório | Mudança proposta e uso pedagógico |
|---|---|---|
| [Contra o Tempo](../../produto/contra-o-tempo.md) | Questões objetivas e V/F, relógio, bônus e pacote offline com gabarito. | Filtrar por catálogo aprovado e período. Registrar primeira confirmação, acerto, não alcançada, esgotamento e pausa. Criar prática equivalente sem pressão. Tempo de partida e XP ficam fora da prova. |
| [Tabuada Flash](../../produto/tabuada-flash.md) | Alternativas, régua, teclado, blocos, diferentes formatos e gerador que pode ampliar operandos. | Aplicar limites de operação, fatores, faixa, significado, reagrupamento, suporte e mês antes de gerar. Se não houver combinações distintas suficientes, oferecer reduzir a quantidade ou rever o escopo com o professor. Nunca ampliar silenciosamente. A régua escolhida pela interface não comprova a estratégia do aluno. |
| [Roleta Matemática](../../../src/lib/math-roulette.ts) | Dez rodadas, quatro operações, animação e janela de resposta de 10 s. Partidas e relatório próprios. | Selecionar operações autorizadas no servidor, separar espera da roleta, revelação, resposta e expiração. Oferecer alternativa sem limite e movimento reduzido. Distinguir tempo esgotado de erro. Manter como treino voluntário. |
| [Vida Matemática](../../produto/vida-matematica.md) | Cinco missões, tentativas até acertar, pistas, registro final e XP único por fase. | Mapas de 2º e 5º ano com quatro módulos cada. As fases novas seguirão a [liberação diária por habilidade trabalhada](../../produto/vida-matematica.md#liberação-diária-por-habilidade). Capturar o caminho até o acerto e o primeiro compromisso antes da pista. Permitir repetir para aprender sem duplicar XP nem contar a mesma tarefa várias vezes. |
| Atividades do professor | Banco de questões, cópia por atividade, respostas objetivas e correção manual. | Acrescentar modelos de montagem, seleção de imagens, resposta numérica e comparação de caminhos. Distinguir item livre, prática revisada e item reservado para avaliação. Preservar correção humana de respostas abertas. |

Em todos os jogos, mostrar resposta e explicação depois do erro conforme a mecânica de treino. Na prova, adiar correção até o encerramento adequado. Preservar fórmulas de XP existentes na prática até decisão específica por jogo. A avaliação proposta não gera vantagem de ranking.

### Revisão das cinco fases de Vida Matemática

O [catálogo atual](../../../src/lib/vida-matematica.ts) aceita a conclusão depois que todos os desafios foram acertados, mesmo após erros. Por isso, a razão entre acertos finais e número de desafios sempre chegaria a 100% em uma conclusão válida. O histórico tem utilidade como registro de prática. Não reclassificar o passado pelo novo algoritmo.

| Fase existente | Destino candidato para o 5º | O que rever antes da publicação |
|---|---|---|
| A lista da feira | B1, retomada EF04MA25 e EF04MA03 | Marcar separadamente custo, total e troco. “Quais produtos faltam?” é compreensão da história. Excluir do denominador matemático. |
| A encomenda da padaria | B2, EF05MA08 e retomadas | Separar partilha de formação de grupos. Desmembrar perguntas com duas respostas ou explicitar crédito. Acrescentar uma decisão de combinação para EF05MA09. |
| A horta da praça | B3, EF05MA19/20 | O cálculo de um único canteiro não basta para EF05MA20. Incluir comparação com mesma medida de contorno e áreas diferentes. |
| O carrinho sem saldo | Edição revisada para problemas aditivos, B2 ou B3 | A pergunta sobre 20 − 36 exige resultado negativo. Na nova versão perguntar quanto falta para 36 e permitir conferir 20 + 16. Manter o original fora da trilha avaliada. |
| Pizza para três | B3, EF05MA03/04 e operações de partilha | Diferenciar o inteiro “uma pizza” do inteiro “pedido inteiro”. Pedir que a criança mostre por que 2/6 e 1/3 indicam a mesma parte. |

O 2º recebe as quatro histórias próprias descritas nas [trilhas](02-bimestres.md). Reutilizar Souzinha, Mariana, poses e cenários compatíveis. Manter IDs de fases antigas, conquistas e progresso. Uma edição curricular com enunciados ou gabaritos alterados recebe versão identificável. Separar identidade da fase, versão jogada, oferta para a turma e chave de recompensa. Atualização de arte não concede XP de novo.

### Como criar uma fase

Para autoria de novas histórias do Vida Matemática, siga o [guia de criação de fases](../../produto/vida-matematica.md#como-acrescentar-uma-fase), que inclui o vínculo curricular, a prioridade a cenários de Itapecuru Mirim e a revisão dos recursos visuais.

1. Selecionar uma situação familiar e um objetivo central. Planejar de três a cinco decisões curtas no 2º e de quatro a seis no 5º como hipótese de usabilidade. Separar falas, navegação e desafios avaliáveis.
2. Escrever o caminho sem ajuda, a pista matemática graduada, a explicação visual do erro e uma tarefa de transferência com números novos. A criança confirma a montagem antes de o sistema registrar uma resposta.
3. Reservar uma pausa para raciocínio em alguns desafios. Em celulares, manter a cena necessária visível enquanto a criança responde. Permitir pular a explicação ou demonstrá-la ao professor.
4. Revisar roteiro, arte, áudio, modo sem conexão e alternativa acessível. O professor vê uma prévia por ano e bimestre com códigos, limites e motivos de exclusão. O servidor valida a mesma oferta ao listar, iniciar e concluir.

## Dinheiro brasileiro como material manipulável

**Exemplo de treino do 2º, B2.** A personagem mostra uma cédula de R$ 2. A criança recebe imagens de duas moedas de R$ 1, quatro de 50 centavos e quatro de 25 centavos. “Troque a nota por moedas do mesmo valor.” Ela escolhe peças e confirma. Depois vem “Mostre outro jeito”. Aceitar duas de R$ 1, quatro de 50 centavos, uma de R$ 1 com quatro de 25 centavos e quaisquer outras combinações válidas do estoque. Mudar a ordem das mesmas peças não cria outra combinação. Outra combinação não demonstra por si só outro método.

**Exemplo de treino do 5º, B3.** Mostrar etiqueta de R$ 40,00, desconto de 25% e uma cédula de R$ 50. Primeiro perguntar o valor do desconto, depois o preço a pagar e enfim o troco. São R$ 10,00, R$ 30,00 e R$ 20,00. Perguntar se a quarta parte ou duas metades sucessivas ajudaram, deixando espaço para outro caminho. Em avaliação, evitar três erros encadeados. Fixar o preço correto no item independente de troco ou contar o conjunto como uma única situação com rubrica explícita.

**Critérios de aceitação do componente**

- Catálogo por denominação, família, tipo, imagem, origem, direito de uso, revisão, narração e descrição. Conferir frente, valor, unidade, legibilidade e cor com referência oficial. A [cartilha do Banco Central, seção 4](https://bcb.gov.br/content/cedulasemoedas/cedulas_moedas_docs/material_apoio/cartilha_segunda_familia_real.pdf#page=23) trata da reprodução de notas. Confirmar condições para cada uso digital e impresso e obter autorizações aplicáveis. Peças didáticas genéricas servem a protótipos de treino de valor. Para concluir uma nova fase do Vida Matemática com dinheiro em espécie, use [imagens aprovadas de moedas ou cédulas reais](../../produto/vida-matematica.md#moedas-e-cédulas-do-real).
- Representar valores por inteiros em centavos, com formatação brasileira. Validar soma, estoque, quantidades inteiras não negativas, peças permitidas, unicidade das opções e existência de solução. Aceitar todas as soluções especificadas pela regra. Evitar arredondamento implícito.
- Permitir selecionar, desfazer, remover e confirmar por toque, teclado ou tecnologia assistiva. Anunciar a peça selecionada. O total automático só aparece quando somar não é o objetivo. Se nomear a peça entregar o gabarito em reconhecimento visual, oferecer forma paralela revisada e informar o que ela mede.
- Testar exemplos limítrofes como 100 centavos, cinco moedas de 10 centavos, troco zero, saldo insuficiente e duas composições em ordem diferente. A arte não pode adicionar uma peça decorativa confundível com o estoque.

## A pergunta “Como você pensou?”

Primeiro colher uma solução espontânea, sem sugerir o método. Depois oferecer uma pergunta curta, opcional no treino, em tarefas previamente selecionadas na prova. No 2º, a personagem fala e a criança mostra com objetos, aponta cartões narrados ou fala ao professor. No 5º, é possível completar uma expressão, montar passos, comparar duas soluções e justificar uma escolha.

| Momento | Exemplo | O que registrar |
|---|---|---|
| Após confirmar | “Como você fez?” | Autodeclaração opcional. Exemplos de categorias incluem contagem, completar dez, decomposição, dobro, inversa, desenho, cálculo escrito, fato conhecido, outro ou não sei explicar. |
| Demonstração | “Pode me mostrar?” | Passos matemáticos confirmados ou observação docente. Registrar se o caminho foi espontâneo, sugerido ou só reconhecido. |
| Alternativa | “Dá para fazer de outro jeito?” | Segunda solução válida, família de método e grau de orientação. Uma troca de cor ou posição não caracteriza novo raciocínio. |
| Escolha | “Qual jeito você usaria aqui? Por quê?” | Adequação ao problema, comparação e justificativa por expressão, fala, gesto ou outra comunicação. |

Se a criança resolve mentalmente e marca “outro”, oferecer observação posterior. Se o sistema só apresentou dois métodos prontos, registrar reconhecimento com apoio. Se não houve oportunidade de explicar, flexibilidade fica sem observação. Não gravar voz, vídeo, desenho livre nominal, movimentos do mouse ou sequência de teclas por padrão. O registro estruturado pelo professor é suficiente para a primeira versão.

## Do jogo ao professor

| Sinal | Evidência defensável | Próxima atividade |
|---|---|---|
| Acerta depois da pista em vários itens | Consegue concluir com mediação. Ainda falta medir independência. | Dar um problema equivalente sem pista inicial. |
| Acerta com um só método econômico | Há evidência de eficiência naquele método. | Convidar a mostrar outro caminho e comparar em números diferentes. |
| Erra com texto longo e resolve com narração equivalente | Pode haver uma barreira de acesso ou leitura. | Revisar o item com o professor em condição acessível. |
| Acerta por caminhos distintos e explica a escolha | Há evidência qualitativa de flexibilidade. | Propor transferência para valores ou representação novos. |

Os jogos alimentam a visão formativa do 2AFM. A participação voluntária, a velocidade e as repetições não elevam o resultado da avaliação comum. Ver [separação das fontes](05-2afm.md).
