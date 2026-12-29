# Fluência Matemática · do MVP ao piloto curricular

**Piloto local · 2º e 5º ano do Ensino Fundamental · quatro bimestres**

O repositório já oferece **quatro bimestres para as duas séries** em um ensaio local com dados fictícios. A criança joga uma história adequada ao que estudou, faz uma avaliação geral e recebe uma devolutiva. O professor vê a aprendizagem observada, a evidência e uma sugestão de intervenção. A Secretaria consegue conferir de onde veio cada questão e por que o sistema sugeriu cada nível.

A implementação e suas condições de execução estão no [guia técnico](../../tecnico/piloto-curricular.md). Os conteúdos, cortes, critérios de acessibilidade e procedimentos para uso escolar ainda precisam de homologação.

**Teste das oito etapas** · [Guia integrado, relatórios e ensaio](12-diagnostico-e-ensaio.md). A turma A permite publicar e responder. A B já tem quatro bimestres fictícios. O professor confere cada nível, simula os cortes e acompanha ações. Coordenação e Secretaria recebem indicadores protegidos.

**Próxima reunião** · [Oito etapas e roteiro da demonstração](10-etapas.md). Já é possível testar planejamento, práticas, uma trilha por série, avaliação com reposição e revisão no piloto local. Veja o [roteiro das etapas 04 a 06](11-piloto-aluno-e-avaliacao.md). Os cortes continuam em discussão.

## O que muda para a escola

| Bimestre | 2º ano | 5º ano |
|---|---|---|
| 1º | **Banca das frutas.** Coleções, adição, percursos, calendário e dados. | **Feira e entrega.** Orçamento, operações retomadas, seis ordens, sólidos e tempo. |
| 2º | **Lojinha da escola.** Horários, medidas, fatos aditivos e trocas com cédulas e moedas. | **Padaria.** Embalagens, medidas, combinações, frações e igualdade. |
| 3º | **Mural de coleções.** Centenas, padrões, compra e venda, figuras e gráficos. | **Horta e orçamento.** Área, perímetro, equivalências, decimais e porcentagem. |
| 4º | **Festa das equipes.** Grupos iguais, dobro, metade, triplo, terça parte e chance. | **Mostra escolar.** Coordenadas, volume, partilha proporcional, pesquisa e probabilidade. |

Cada linha representa uma trilha do Vida Matemática, atividades complementares e uma avaliação geral por série. No 2º, imagens, narração e materiais manipuláveis fazem parte do desenho desde a primeira tela. A prova deve estar acessível mesmo a quem não terminou os jogos.

**A base curricular.** Foram analisadas 227 páginas transcritas em 18 documentos do 1º ao 5º, além do protocolo de duas páginas. A BNCC orienta a aprendizagem. Os programas recebidos organizam os meses e bimestres. Os perfis descrevem a chegada esperada. Saeb e SEAMA ajudam a construir tarefas e investigar dificuldades. Suas escalas não são notas do aplicativo.

O programa do 5º começa retomando muito do 3º e do 4º. No 2º, reconhecer dinheiro vem antes de formar valores equivalentes. Por isso, cada item deve guardar o ano da turma, o ano de origem da habilidade, a página, o objetivo e o momento em que foi ensinado. Há divergências a resolver, inclusive intervalos da escala do 2º e um código de dinheiro associado à combinatória no mapeamento do 5º.

## Como o professor leria o 2AFM

O **Algoritmo de Análise de Fluência Matemática (2AFM)** apresenta três Parâmetros de Fluência Matemática (PFMs). Considere uma criança que resolveu 8 + 7.

| PFM | Evidência procurada | Exemplo de etiqueta bimestral fictícia |
|---|---|---|
| Precisão | Acertou 15 antes de receber pista? | **Consolidado** · 8 acertos em 10 respostas iniciais |
| Eficiência | Completou dez e somou cinco com autonomia e economia de passos? | **Consolidado** · em 3 de 4 observações demonstrou ao menos esse nível |
| Flexibilidade | Também mostrou 7 + 7 + 1 e explicou quando escolheria cada caminho? | **Em desenvolvimento** · ainda precisou de orientação para variar a estratégia |

A próxima ação para essa criança é pedir duas soluções para uma nova soma e conversar sobre a escolha. Mandá-la apenas responder mais rápido não investigaria a dificuldade observada.

O protocolo define **Inicial, Em desenvolvimento, Consolidado e Avançado**. Não fixa percentuais. Para testar os valores sugeridos na reunião, a proposta usa 25% como sinal de atenção dentro do nível Inicial, 50% e 75% como entradas nos níveis seguintes e **mais de 90%** para Avançado. Para eficiência e flexibilidade, calcular a frequência com que a criança demonstra os comportamentos descritos na rubrica. Tempo isolado, XP e resposta após pista não comprovam fluência.

O motor exibe “Fluência demonstrada no recorte” quando os três PFMs atingem pelo menos o nível 3 e há evidência suficiente. Se faltar observação, mostrar **perfil parcial**. A síntese é experimental e deve passar pela validação dos especialistas.

## Como começar com segurança

1. **Oficina com a rede.** Confirmar edição curricular, diferenças entre etapas e bimestres, pendências das fontes e critérios para corrigir exemplos de cada nível.
2. **Ensaio com dados fictícios.** Percorrer uma missão por série, a sondagem de duas estratégias, a prova, a revisão docente e o painel no ambiente local. Testar 10 itens no 2º e 12 no 5º, com quatro sondagens integradas em dois momentos.
3. **Inclusão e privacidade.** Oferecer recursos de acesso a todos. Separar apoios pedagógicos de eventual informação restrita sobre deficiência. Manter os alunos nos relatórios gerais e criar acompanhamento autorizado de barreiras e evolução, sem reduzir a pontuação pelo uso de apoio.
4. **Tecnologia.** A aplicação comum usa Next.js, TypeScript, Prisma e Neon. O ensaio usa PostgreSQL local, com correção no servidor, regras versionadas e controle de reenvio. Python pode apoiar a calibração posterior. O piloto dispensa aprendizado de máquina.
5. **Um bimestre acompanhado.** Comparar as sugestões com julgamentos docentes independentes. Medir acesso, cobertura, tempo de correção e utilidade das intervenções. Aprovar cada dimensão antes de ampliar a oferta.

## Onde aprofundar

| Para consultar | Documento |
|---|---|
| Base de pesquisa, inconsistências e aprovação de itens | [01 · Análise das fontes](01-fontes.md) |
| Objetivos por mês e missões das duas séries | [02 · Oito trilhas bimestrais](02-bimestres.md) |
| Revisão dos quatro jogos, dinheiro, áudio e estratégias | [03 · Jogos e evidências](03-jogos.md) |
| Oito matrizes de prova e dois cadernos de referência de B1 | [04 · Avaliação bimestral](04-avaliacao.md) |
| Critérios, percentuais, exemplos calculados e casos sem evidência | [05 · Especificação do 2AFM](05-2afm.md) |
| Cadastro, acessibilidade, relatórios e proteção de crianças | [06 · Inclusão e dados](06-inclusao-e-dados.md) |
| Bibliotecas, Python na Vercel, banco, eventos, escala e offline | [07 · Proposta de evolução da arquitetura](07-arquitetura.md) |
| Etapas, testes, calibração e pauta para a próxima reunião | [08 · Implantação e validação](08-implantacao.md) |
| Originais, páginas, 48 habilidades das séries e 61 descritores matemáticos do SEAMA | [09 · Índice curricular](09-indice-curricular.md) |
