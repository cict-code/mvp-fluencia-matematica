# Vida Matemática — regras de negócio e autoria de fases

Este guia reúne o funcionamento atual do jogo, as [regras de liberação curricular](#liberação-diária-por-habilidade) e o [processo para criar novas fases](#como-acrescentar-uma-fase). As regras de autoria orientam as novas histórias, e o agendamento por habilidade segue como próxima etapa de implementação.

## Acesso e módulos

Vida Matemática é um jogo de prática no dia a dia. O mapa fica em `/aluno/jogos/vida-matematica`, com atalhos na barra inferior, na Vitrine de Jogos, na barra lateral e no Início das telas maiores. Nas telas de até 680 px, o botão central amarelo da barra inferior é o acesso rápido. A página **Atividades** reúne as propostas da turma e, no piloto, as avaliações bimestrais.

Na aplicação comum, o catálogo clássico de cinco fases está ao alcance de alunos autenticados. A confirmação de conclusões exige escola e turma. No piloto, a matrícula ativa no 2º ou no 5º ano dá acesso ao mapa curricular da série, organizado em **Módulo 1**, **Módulo 2**, **Módulo 3** e **Módulo 4**, com uma história existente em cada módulo. É possível trocar de módulo e jogar qualquer história de demonstração. Quando o aluno abre o mapa, o jogo destaca o primeiro módulo com uma história pendente. No 5º ano do piloto, **Ctrl + Shift + L** mostra ou oculta o atalho **Histórias anteriores**, que abre as cinco fases clássicas. Dentro do acervo, **Voltar aos módulos** fica disponível. IDs, partidas e conclusões existentes são preservados.

O acervo clássico contém **A lista da feira**, [**A encomenda da padaria**](aventura-cotidiano/fase-02-encomenda-padaria.md), [**A horta da praça**](aventura-cotidiano/fase-03-horta-da-praca.md), [**O carrinho sem saldo**](aventura-cotidiano/fase-04-carrinho-sem-saldo.md) e [**Pizza para três**](aventura-cotidiano/fase-05-pizza-para-tres.md). Para apresentação, as cinco fases estão abertas.

A fase 3 traz cinco cenários, seis problemas de geometria e cálculo, duas personagens secundárias novas e representações visuais de contorno, área, compra de corda, bandeirinhas e fileiras de mudas. A fase 4 traz cinco cenários, seis problemas de multiplicação, subtração, número negativo e divisão, além da interface visual de loja simulada. O pagamento só ocorre após autorização da Professora Joana. A fase 5 acompanha três amigos na pizzaria: seis problemas de fração e divisão, quatro cenários, sprites novos de Lia e Ravi e divisão visual de fatias e valores.

## Mapa de fases

O mapa segue a referência visual enviada pelo idealizador em 08/12/2026: cabeçalho central, painel “Sua jornada” com total de fases concluídas, título “Fases da Aventura” e cartões horizontais compactos. Cada cartão reúne cenário, número e local da fase, título, descrição, duração aproximada, conquista, estado e ação **Jogar**, **Continuar** ou **Rever**. O controle de lista/grade altera a disposição dos cartões sem alterar o progresso. Em tablet, o painel de jornada passa para cima da lista; em celular, os cartões reorganizam imagem, texto e botão em uma ou duas colunas conforme a largura. O mapa mantém as cinco fases abertas durante a apresentação. As capas das fases ainda não concluídas aparecem em preto e branco; ao concluir uma fase, sua capa volta a ter as cores originais.

No desenvolvimento, o cache do PWA pode manter arquivos do Next.js com o mesmo endereço após uma edição. O service worker `vida-shell-v3` consulta a rede primeiro para `/_next/static/` e só usa o cache quando está offline; ao ativar, remove os caches antigos `vida-shell-v1` e `vida-shell-v2`. Após atualizar o worker, uma nova recarga da aba traz o mapa atualizado. O registro de conclusão e as partidas locais ficam no armazenamento separado e não são apagados por essa troca de cache.

A abertura mostra o mapa, a seleção entre **Souzinha** e **Mariana**, o título e a descrição do “desafio de hoje”. A história alterna diálogos e cinco desafios de interpretação: custo das maçãs, itens restantes na lista, total, troco e conferência da missão. Respostas erradas dão pista e permitem nova tentativa. O ritmo foi planejado para **cerca de 3 a 5 minutos** de leitura e interação; não há cronômetro que force espera. A conquista é **Explorador da Feira** e a primeira conclusão confirmada concede 60 XP. Repetições não somam XP.

A música de fundo das cinco fases é o instrumental fornecido pelo idealizador, convertido de WebM/Opus para MP3 (`public/games/vida-matematica/trilha-instrumental.mp3`, aproximadamente 5min18s, 96 kb/s). O som vem ativado por padrão e a trilha começa no primeiro toque do aluno para abrir a missão, como exigem os navegadores. Ela toca em loop com volume de 38%, e o botão permite pausar ou retomar; se a reprodução falhar, o botão mostra “Tocar música” e uma mensagem orienta a nova tentativa. Ao concluir uma missão, a trilha para e volta ao início, toca uma única vez `public/games/vida-matematica/efeito-vitoria.mp3` (7,4 segundos, convertido do WebM/Opus fornecido) e o efeito é pausado e reiniciado após terminar. O mapa permanece em silêncio até o aluno abrir outra missão ou jogar novamente. Se o som estiver desligado, o efeito de conclusão não toca. Os efeitos de acerto, erro e avanço usam Web Audio. No acerto, o personagem comemora com confete e três notas ascendentes; no erro, reage com dúvida, a cena sacode e soam duas notas descendentes. Animações de entrada, movimento suave dos personagens, progresso e conclusão respeitam `prefers-reduced-motion`.

## Liberação diária por habilidade

Esta especificação orienta a autoria das novas fases e a futura integração com a matriz curricular. A oferta diária começa com o 2º e o 5º ano. O mapa atual já mostra os quatro módulos, e as histórias existentes continuam seguindo a disponibilidade de demonstração.

1. **Gatilho na matriz.** Quando o professor marca uma ocorrência como **Trabalhada**, o sistema agenda fases para a turma daquela ocorrência. A oferta identifica turma, ano letivo, ocorrência curricular, habilidade BNCC e módulo. Um mesmo código pode aparecer como retomada em outra série ou em outro módulo. **Pendente** e **Planejada** não iniciam liberações. Repetir o registro de **Trabalhada** para a mesma ocorrência não duplica a oferta.
2. **Fases de uma habilidade.** Cada lote reúne pequenas histórias voltadas à prática da habilidade registrada, com situações do cotidiano, diálogos, desafios, pistas e retorno após a resposta. O alvo é de **3 a 5 minutos por fase**. O módulo corresponde à posição curricular da ocorrência, enquanto o ritmo da história segue o padrão do jogo.
3. **Cadência.** A turma recebe até **X fases por dia de cada habilidade trabalhada**, até o fim do lote disponível. A quantidade por dia é uma regra a definir, assim como o horário da primeira liberação e a contagem de fins de semana, feriados e dias letivos.
4. **Acúmulo e ordem.** Fases liberadas permanecem disponíveis até serem concluídas, inclusive na abertura de outro módulo. Por exemplo, se o Módulo 2 abrir com fases do Módulo 1 pendentes, o mapa mantém as de ambos os módulos. O aluno joga ou retoma uma fase por vez, seguindo a ordem prevista na trilha. O mapa deve diferenciar o que já foi liberado, o próximo passo e as fases concluídas.
5. **Validação e progresso.** O servidor verifica a matrícula e a oferta da turma ao listar, iniciar e registrar a conclusão de uma fase curricular. O calendário de liberação deve ser consistente entre dispositivos. A sincronização deve preservar fases já baixadas, conclusões e envios pendentes. Revisitar uma fase segue a regra de XP único por fase. Antes de implementar, definir como tratar correções de um registro de **Trabalhada** e mudanças de turma.

**Exemplo didático.** Ao trabalhar **EF01MA13 · Figuras geométricas espaciais** como retomada no 2º ano, o professor marca a ocorrência como **Trabalhada**. Um lote de cinco fases pode propor reconhecer e comparar sólidos em embalagens, brinquedos e objetos do bairro. Se a cadência definida for de uma fase por dia, cinco dias de liberação completam a oferta. Se o aluno ficar dois desses dias sem jogar, as fases dos dois dias ficam disponíveis quando ele voltar. Outra turma só recebe o lote a partir do registro da própria turma.

A criação desses roteiros e a implementação do agendamento fazem parte da próxima etapa. A avaliação bimestral continua sendo publicada separadamente pelo professor.

## Regras de negócio para novas fases

### Vínculo curricular e dificuldade

Toda nova fase curricular pratica **uma habilidade principal da BNCC**. O roteiro pode ser preparado antes da aula. A oferta à turma depende do registro de que a habilidade foi trabalhada. Use o [índice curricular do 2º e do 5º ano](../planejamento/fluencia-bimestral/09-indice-curricular.md) e a matriz da turma para conferir a série de aplicação, o código, a descrição da habilidade e a ocorrência do bimestre ou mês. Registre se é conteúdo da série ou retomada. Um código de 1º ano em uma retomada do 2º ano mantém o código de origem e tem desafios adequados à turma do 2º.

Escreva o que o aluno precisa fazer para avançar, por exemplo, associar um objeto cotidiano ao sólido geométrico que ele lembra. Esse objetivo deve orientar as decisões que fazem a história progredir. Pré-requisitos entram como apoio e a fase mantém um único alvo pedagógico. Planeje **3 a 5 minutos** de leitura e interação, com tempo livre para pensar.

| Série de aplicação | Como calibrar a fase |
| --- | --- |
| 2º ano | Falas curtas, instruções de uma ação por vez, objetos que a criança possa contar, comparar ou agrupar e números compatíveis com o que a turma praticou. A imagem, a narração e a pista ajudam a entender a situação. |
| 5º ano | Situações com mais autonomia e possibilidade de comparar estratégias ou representações. Use frações, decimais, medidas ou problemas de mais de uma etapa quando estiverem no recorte trabalhado. A complexidade vem da decisão matemática, com texto enxuto. |

### Ambientação em Itapecuru Mirim

Sempre que a habilidade e o roteiro permitirem, situe a história em **Itapecuru Mirim, no Maranhão**. Use o contexto local para criar a situação matemática. Uma feira pode motivar uma troca de dinheiro, uma praça pode motivar uma comparação de formas e uma escola pode organizar uma coleta de dados. O Mercado Público Municipal e as margens do rio Itapecuru são referências locais para desenvolver cenários. [Inventário turístico municipal](https://mapa.cultura.gov.br/files/space/35157/invent%C3%81rio_tur%C3%8Dstico.pdf#page=77) · [Prefeitura de Itapecuru Mirim](https://www.itapecurumirim.ma.gov.br/omunicipio.php).

No roteiro, indique se o local é real ou se é uma cena fictícia inspirada no município. Para retratar um lugar específico, confirme nome, aparência e detalhes usados na cena com fontes ou fotos de referência. Em uma cena fictícia, a ambientação pode continuar sendo Itapecuru Mirim, com personagens, situações e valores inventados para a missão. Registre a razão no roteiro quando outro lugar for necessário. Essas instruções valem tanto para autoria humana quanto para ideias, diálogos e imagens propostos por IA.

### Personagens, cenários e sprites

- Consulte primeiro os [storysheets de Souzinha e Mariana](aventura-cotidiano/personagens.md), a [biblioteca de sprites](aventura-cotidiano/sprites.md) e os cenários em [public/games/vida-matematica](../../public/games/vida-matematica). Para cada cena, liste o fundo, os objetos e as poses existentes que podem ser reaproveitados.
- Gere uma peça nova quando o roteiro pedir uma expressão, pose, objeto ou cenário sem equivalente. Para uma nova ação do protagonista, produza poses correspondentes para Souzinha e Mariana. Preserve rosto, roupa, proporções e o estilo de ilustração 2D dos storysheets.
- Adicione os arquivos aprovados ao repositório, com nomes que descrevam o uso, como `personagem-apontando.webp`. Use WebP otimizado e transparência nos sprites de personagens e objetos. Mantenha fundos, personagens e objetos em camadas separadas. Mostre textos, medidas e quantidades variáveis pela interface.
- Registre no roteiro os arquivos reaproveitados e os novos, com referência visual e origem. Quando incluir um novo recurso no jogo, confira sua inclusão na preparação offline.

### Moedas e cédulas do real

Reutilize primeiro o acervo do projeto em [`src/assets/moedas-e-cedulas/`](../../src/assets/moedas-e-cedulas). A pasta reúne 12 imagens JPEG do real.

| Tipo | Arquivos disponíveis |
| --- | --- |
| Moedas | `5-centavos.jpeg`, `10-centavos.jpeg`, `25-centavos.jpeg`, `50-centavos.jpeg` e `1-real.jpeg`. |
| Cédulas | `2-reais.jpeg`, `5-reais.jpeg`, `10-reais.jpeg`, `20-reais.jpeg`, `50-reais.jpeg`, `100-reais.jpeg` e `200-reais.jpeg`. |

Ao preparar uma fase com dinheiro em espécie, cite no roteiro os arquivos exatos que serão usados e confira se cada imagem corresponde ao valor do desafio.

Em fases com dinheiro em espécie, mostre **imagens de moedas ou cédulas reais do Brasil** com a denominação correta. Use acervos oficiais ou imagens com permissão de uso registrada. Para cada peça, guarde valor, unidade, família, face exibida, fonte e condições de reprodução. Confira a imagem contra as referências do Banco Central e consulte a política de reprodução antes de versionar ou distribuir a peça. [Cédulas do real](https://www.bcb.gov.br/cedulasemoedas/cedulas) · [Moedas do real](https://www.bcb.gov.br/dinheirobrasileiro/segunda-familia-moedas.html) · [Política de reprodução de cédulas](https://www.bcb.gov.br/content/cedulasemoedas/cedulas_moedas_docs/material_apoio/cartilha_segunda_familia_real.pdf#page=23).

A IA pode propor quais peças entram no desafio. A arte das peças deve vir de uma referência autorizada do dinheiro real. Quando faltar uma imagem aprovada, marque a pendência no roteiro antes de concluir a fase. Exiba preços, totais, recibos e saldos pela interface, com formatação brasileira. Teste a leitura do valor no celular e ofereça descrição ou narração adequada ao objetivo. Em reconhecimento visual, revise uma alternativa acessível quando narrar a denominação revelar a resposta.

Modele os cálculos em centavos inteiros e confira os preços, o total e o troco com os dados exibidos. Se a tarefa pedir a formação de um valor com as peças disponíveis, aceite todas as combinações válidas do estoque. Por exemplo, em uma troca fictícia no mercado, uma cédula de R$ 2,00 pode ser trocada por duas moedas de R$ 1,00 ou quatro de 50 centavos, se essas peças estiverem disponíveis. Use valores fictícios no desafio e mantenha cada peça legível e selecionável. [Planejamento das tarefas com dinheiro](../planejamento/fluencia-bimestral/03-jogos.md#dinheiro-brasileiro-como-material-manipulável).

## Como acrescentar uma fase

1. **Definir a habilidade.** Preencha série, módulo, ocorrência, código BNCC, fonte, objetivo que o aluno deve demonstrar e natureza do conteúdo, como habilidade da série ou retomada. Confirme que os conhecimentos exigidos correspondem ao que a turma trabalhou.
2. **Escrever a história.** Escolha uma situação do cotidiano em Itapecuru Mirim quando possível. Formule um começo que dê um objetivo a Souzinha ou Mariana, decisões que façam a história avançar e um desfecho que mostre o resultado da matemática. Como ponto de partida, use três a cinco decisões curtas no 2º ano e quatro a seis no 5º. Ajuste pelo tempo real de leitura e interação.
3. **Especificar cada desafio.** Registre enunciado, dados visíveis, ação esperada, respostas aceitas, pista para nova tentativa e explicação do acerto. Inclua pelo menos uma variação curta para a criança aplicar a ideia com outros objetos, números ou posições. Confira enunciado, arte, opções e gabarito em conjunto.
4. **Planejar a arte.** Registre cenários, objetos e poses reaproveitados. Liste somente as peças novas necessárias e a fonte de referência de cada uma. Para dinheiro em espécie, vincule as denominações às imagens aprovadas antes da integração.
5. **Revisar e integrar.** Registre o roteiro em `docs/produto/aventura-cotidiano/`, os recursos em `public/games/vida-matematica/` e a fase no catálogo curricular correspondente quando a oferta por habilidade for implementada. O [catálogo do piloto](../../src/lib/pilot/chapters.ts) exemplifica o vínculo por série e código. O [catálogo clássico](../../src/lib/vida-matematica.ts) guarda as histórias existentes. Atribua IDs estáveis à fase e aos desafios e identifique mudanças de enunciado ou gabarito por versão. Preserve os IDs já usados em conclusões, respostas e XP.
6. **Conferir a fase.** Teste o percurso completo com ambos os protagonistas, incluindo erro, pista, nova tentativa, conclusão e repetição. Verifique tempo, legibilidade e interações no celular, com som desligado e movimento reduzido. Quando a liberação curricular estiver integrada, verifique também se a turma certa recebe a fase após o registro de **Trabalhada**, se fases pendentes continuam disponíveis e se a sincronização mantém a conclusão e o XP único.

### Modelo de pedido para uma IA

O mesmo modelo serve para preparar o roteiro antes de produzir imagens.

```text
Proponha uma fase de 3 a 5 minutos do Vida Matemática.
Série da turma: [2º ou 5º ano]
Módulo e ocorrência na matriz: [módulo, bimestre ou mês e referência]
Habilidade BNCC: [código, descrição confirmada e fonte]
Conteúdo trabalhado: [o que a turma praticou e em que nível]

Priorize uma história ambientada em Itapecuru Mirim, Maranhão.
Identifique o local como real, com fonte, ou fictício inspirado no município.
Use Souzinha ou Mariana e as referências visuais do repositório.
Todos os desafios devem contribuir para a mesma habilidade.
Entregue título, objetivo observável, resumo, cenas, falas e duração estimada.
Para cada decisão, informe os dados que a criança vê, as respostas aceitas,
uma pista, a explicação do acerto e uma forma de variar a situação.
Liste cenários, objetos e sprites reutilizáveis e justifique as peças novas.
Para dinheiro em espécie, prefira os JPEGs de src/assets/moedas-e-cedulas/.
Liste as peças, os nomes dos arquivos e as fontes das imagens. Deixe como
pendente qualquer peça sem referência ou uso aprovado.
Sinalize dados locais ou vínculos curriculares que precisem de confirmação.
```

**Exemplo de ponto de partida.** Em uma retomada de **EF01MA13** no 2º ano, Souzinha ou Mariana ajuda a separar objetos em uma barraca inspirada no Mercado Público Municipal. Lata, caixa e bola servem para associar objetos a sólidos geométricos. As decisões e a variação da tarefa continuam voltadas ao reconhecimento de formas. O cenário de feira e poses como `apontando` e `pensando` podem ser reaproveitados. [Ocorrência curricular do 2º ano](../planejamento/fluencia-bimestral/02-bimestres.md#b1--a-sala-e-o-caminho-até-a-feira).

## Arte e arquivos

Os [storysheets originais](aventura-cotidiano/personagens.md) são a referência obrigatória. A [biblioteca de 24 sprites](aventura-cotidiano/sprites.md) documenta doze poses reutilizáveis de cada protagonista e suas regras de uso. As peças geradas nesta entrega estão em `public/games/vida-matematica/`:

| Arquivo | Uso |
| --- | --- |
| `feira-cenario.webp` | Cena principal e banners |
| `keven-lista.webp`, `fernanda-lista.webp` | Protagonistas, com mochila e lista |
| `feirante.webp` | Dona Rosa, personagem secundária |
| `macas.webp`, `bananas.webp`, `pao.webp` | Objetos dos desafios |
| `sprites/keven-*.webp`, `sprites/fernanda-*.webp` | Doze expressões e ações por protagonista, selecionadas durante o diálogo |

Foram geradas com a ferramenta interna de imagem, usando os storysheets como referência de estilo e de identidade dos protagonistas. Os PNGs gerados foram convertidos para WebP no repositório; personagens e objetos mantêm transparência. A fase 2 acrescenta quatro cenários (`padaria-fachada`, `padaria-forno`, `padaria-caixa`, `clube-leitura`), duas poses de Dona Bia, duas da Professora Joana, um pão de queijo e uma caixa de entrega. A fase 3 acrescenta cinco cenários, três poses de Seu Mauro, duas de Dona Lina e três objetos. A fase 4 acrescenta cinco cenários, uma pose com celular para cada protagonista, um pacote com quatro lápis e uma caixa escolar; reutiliza a Professora Joana. A fase 5 acrescenta quatro cenários, uma pose com pizza para cada protagonista, duas expressões de Lia e Ravi e uma pizza ilustrada. Os números da encomenda, formas, recibo, mesas e horta são texto da interface para garantir legibilidade e exatidão. A troca de cenário usa uma vinheta em tela cheia com título e subtítulo do destino; com movimento reduzido, a transição é breve e sem animação. A ilustração de dinheiro da prancha gerada foi descartada porque não representava corretamente o real brasileiro.

### Prompts da primeira entrega

- **Cenário:** “Feira brasileira de bairro, barracas de frutas, legumes e pães, árvores e luz da manhã; ilustração 2D com traço e sombreado dos storysheets; centro livre para personagens e interface; sem pessoas ou texto.”
- **Souzinha/Mariana:** “Mesmo personagem do respectivo storysheet, mesma roupa, rosto, cabelo, mochila e linguagem 2D; corpo inteiro em três quartos, sorrindo, com lista de compras; fundo transparente.”
- **Dona Rosa:** “Feirante idosa simpática, pele morena, cabelo grisalho preso, blusa coral e avental azul, cesta de maçãs; mesmo estilo 2D dos storysheets; fundo transparente.”
- **Objetos:** “Cesta com quatro maçãs, cacho de bananas e pão em quadrantes separados, no mesmo estilo 2D e com fundo transparente.”

### Guia de regeneração da fase 2

- **Cenários:** padaria brasileira de bairro pela manhã; fachada, bancada com forno e caixa em arquivos separados. Clube de leitura escolar em outro arquivo. Ilustração 2D com contornos arredondados, sombras suaves e cores quentes compatíveis com Souzinha e Mariana; composição horizontal com área central livre para sprites. Sem letras, números, notas ou pessoas incorporadas ao fundo.
- **Dona Bia:** padeira adulta acolhedora, cabelo castanho preso, avental azul sobre roupa coral; gerar as poses `falando` e `feliz` com rosto, roupa, proporção e iluminação idênticos, corpo inteiro e fundo transparente.
- **Professora Joana:** professora adulta do clube, cabelo escuro cacheado preso, cardigan lilás, blusa clara e saia azul; gerar `falando` e `feliz` no mesmo padrão de duas poses, corpo inteiro e fundo transparente.
- **Objetos:** um pão de queijo e uma caixa de entrega fechada em imagens separadas com fundo transparente. As quantidades e valores são renderizados pelo jogo para que a conta não dependa da imagem.

Os grupos de pães no forno e nas mesas são compostos pela interface com `pao-queijo.webp`; a terceira forma exibe um espaço pendente antes do acerto e seis pães depois. No clube, as três mesas só recebem seis pães cada após a resposta correta.

Quando a biblioteca precisar de uma pose para uma nova ação do protagonista, gerar **uma versão correspondente para Souzinha e Mariana**. Manter os dois na mesma escala, com contorno, luz e paleta coerentes. Separar cenário, personagens e objetos; evitar texto embutido nas imagens. Revisar fidelidade visual, mãos, roupa, transparência e leitura em tela pequena antes de usar.

## Regras de progressão e dados

`vidaStages` é uma lista ordenada de fases. Cada fase tem ID estável, título, descrição, local, conquista, XP e uma sequência de diálogos e desafios. Cada desafio tem ID estável, enunciado, opções, resposta, pista, explicação e recurso visual quando necessário. **Não renomear IDs publicados**, pois eles ligam respostas e conclusões no banco.

**Acesso na apresentação.** As quatro histórias curriculares da série e as fases clássicas acessíveis à matrícula abrem imediatamente no mapa. A liberação por habilidade segue a especificação da próxima etapa acima. O aluno pode revisitar fases concluídas. O mapa permite escolher o personagem das próximas partidas. A escolha atual fica no aparelho. Cada conclusão preserva o personagem usado e, quando o aparelho ainda não tem escolha, a API oferece o personagem da primeira conclusão.

`VidaStageCompletion` guarda aluno, fase, personagem, respostas (incluindo tentativas e tempo por resposta), quantidade de acertos, tempo total e data. A API `/api/student/games/vida-matematica` valida a sessão, a existência da fase e a ordem das respostas no servidor. Há uma conclusão por aluno/fase; o XP usa chave única. Os tempos informados pelo navegador são dados pedagógicos aproximados.

A migração `20261207190000_vida_matematica` cria os registros de conclusão. No piloto, a mesma transação registra evidências formativas dos [capítulos curriculares](../../src/lib/pilot/chapters.ts). O nome apresentado é Souzinha. A chave persistida `keven` continua vinculada ao progresso e aos sprites.

## Offline e PWA

O aplicativo já tem manifesto PWA. O service worker `public/sw-vida-matematica.js` atua na rota do Vida Matemática e guarda o HTML do jogo, recursos estáticos, imagens diretas das cinco fases, a trilha e o efeito de vitória após uma visita online. Os áudios em cache aceitam pedidos de reprodução por partes. O andamento e as respostas ficam em `localStorage`, separados pelo ID do aluno. Ao concluir offline, o jogo guarda um envio pendente e tenta sincronizar quando a conexão volta; há também botão manual. A conclusão só entra no XP oficial após confirmação do servidor. Ao sair da conta, o jogo limpa o armazenamento local e o cache desta aventura. Um dispositivo ainda não preparado online não consegue abrir o jogo offline.

**Limites:** o navegador pode apagar dados locais; a sincronização exige sessão válida. Esta primeira versão deve receber validação com aluno autenticado em celular, tablet e computador e ensaio real de desconexão/reconexão antes de uso em turma.
