# Avaliações de fluência da Secretaria

## Calendário da rede

A Secretaria de Educação elabora as avaliações de fluência da rede que servirão de evidência ao Algoritmo de Análise de Fluência Matemática (2AFM). O calendário anual prevê **pelo menos cinco aplicações**, com uma diagnóstica no início do ano letivo e uma no fim de cada bimestre. Cada caderno tem um público definido por ano escolar e escolas participantes. Aplicações adicionais são possíveis sem substituir os cinco marcos. As datas de exemplo do portal são dados fictícios de 2026.

| Etapa | Momento | Uso pedagógico |
| --- | --- | --- |
| Diagnóstica | Início do ano letivo | Estabelecer a referência inicial e orientar o planejamento. |
| 1º, 2º, 3º e 4º bimestres | Fim de cada bimestre | Acompanhar o percurso no recorte trabalhado e orientar a devolutiva. |
| Extra | Janela definida pela Secretaria | Atender uma necessidade adicional da rede, registrada como aplicação complementar. |

A avaliação da rede tem abertura, fechamento e duração individual. A janela define quando a aplicação está disponível. A duração define quanto tempo cada aluno tem depois de começar. O protótipo usa horário de Brasília (UTC−03:00) para as datas e o relógio do navegador para indicar a situação. A prévia usa a duração individual independentemente da janela da prova. A integração futura usará horário confiável do servidor e encerrará a tentativa até o menor prazo entre a duração individual e o fechamento, conforme o protocolo de aplicação que a rede homologar.

## Acessos e persistência no protótipo

| Rota | Conteúdo |
| --- | --- |
| `/secretaria` | Portal demonstrativo com as escolas, indicadores, alertas e exportações já existentes. |
| `/secretaria/avaliacoes` | Calendário e histórico. Filtros por título, ano letivo, etapa e situação. |
| `/secretaria/avaliacoes/nova` | Criação. Um parâmetro `id` reabre o rascunho salvo no navegador. |
| `/secretaria/avaliacoes/relatorio?id=...` | Janela, situação, caderno, prévia como aluno e relatório por escola. |
| `/sec` e subrotas | Redirecionam para o mesmo caminho em `/secretaria`, preservando a consulta da URL. |

O portal começa em consulta demonstrativa. **Ativar perfil de gestão** habilita o editor e a simulação de aplicação durante a sessão da aba. Essa escolha representa o papel da Secretaria para a demonstração. A mudança de perfil é controlada no navegador e o portal permanece público. O painel autenticado do piloto continua em `/rede-piloto`, com as permissões próprias.

Rascunhos, cadernos publicados na demonstração, imagens e resultados simulados são gravados em IndexedDB no navegador que os criou. A publicação local fecha o caderno para edição e disponibiliza o relatório no histórico local. Um link aberto em outro navegador só encontra os exemplos incluídos no projeto e os registros salvos naquele navegador. Use dados fictícios e mantenha arquivos importantes fora dessa base de ensaio.

## Criar e revisar uma avaliação

1. Abra **Avaliações de fluência**, ative o perfil de gestão e escolha **Nova avaliação**.
2. Em **Aplicação**, informe título, ano letivo, ano escolar, etapa, data e hora de abertura e fechamento, duração inteira em minutos e escolas. Selecione uma escola, um recorte ou toda a rede fictícia. A abertura deve preceder o fechamento e a duração deve caber na janela.
3. Em **Questões e sondagens**, adicione as questões objetivas que o caderno exigir. Cada questão tem enunciado, duas ou mais alternativas diferentes e um gabarito. A ordem pode mudar, e a sondagem, a imagem e o gabarito acompanham a questão pelo seu identificador. O código da habilidade BNCC e a fonte, como livro, página ou endereço, são opcionais.
4. Use **Imagem da questão** para anexar JPEG, PNG ou WebP de até 5 MB por arquivo. A descrição da imagem é exigida para publicação. Preencha-a com as informações necessárias para compreender o desafio e confira a visualização em tela pequena. O arquivo permanece no armazenamento do navegador. Use imagens com permissão de uso.
5. Marque pelo menos **quatro questões** para sondagem. Preencha as duas perguntas e associe suas alternativas aos níveis da rubrica.
6. Em **Revisão**, confira público, prazos, duração, quantidade de questões e sondagens. **Salvar rascunho** permite voltar depois, mesmo com campos pendentes. **Publicar demonstração** valida o caderno e pede confirmação. A publicação só vale no navegador e não envia provas a escolas ou alunos. Se o mesmo rascunho já tiver sido salvo em outra aba, reabra a versão atual no histórico.

## Como funcionam as sondagens

Sondagens são perguntas adicionais sobre os caminhos de resolução. Por exemplo, ao escolher as questões 3, 7, 8 e 19, o caderno passa a conter **oito perguntas de sondagem**. A prévia apresenta a questão objetiva primeiro. Depois de confirmar a resposta, a pessoa vê uma pergunta de eficiência e outra de flexibilidade somente nas questões selecionadas.

| Dimensão | O que a pergunta pode explorar | Exemplo para adaptar à questão |
| --- | --- | --- |
| Eficiência | Adequação, economia de etapas e autonomia na estratégia. | Em uma soma que permite completar dez, apresentar diferentes caminhos e pedir que o aluno reconheça o mais direto para aqueles números. |
| Flexibilidade | Reconhecer, adaptar ou comparar representações e estratégias diferentes. | Pedir que o aluno identifique um caminho diferente que mantém o resultado ou selecione uma justificativa para a troca de estratégia. |

Cada alternativa dessas duas perguntas recebe um nível explícito de **1 a 4**, configurado pelo autor. O nível vem da alternativa escolhida, independentemente da posição dela na lista. Os níveis podem ser diferentes entre eficiência e flexibilidade. A prévia mostra os dois sinais por questão, acompanhados do código da habilidade quando preenchido. Uma resposta ausente fica **Sem resposta**. Os acertos do caderno são contados separadamente e não alteram o nível da alternativa escolhida na sondagem. O cronômetro limita a prévia e não pontua eficiência.

O mapeamento automático ensaia a interação e ajuda a testar uma rubrica. Antes de uma aplicação real, a rede precisa revisar os enunciados, o que cada alternativa permite observar e a adequação de seus níveis para a série. Autodeclarações são indícios. A confirmação de estratégias e a suficiência de evidência continuam seguindo o [protocolo de avaliação e revisão do piloto](../planejamento/fluencia-bimestral/05-2afm.md). O protótipo não consolida nível oficial por habilidade, não calcula PFM com esses sinais e não altera os diagnósticos dos alunos do piloto.

## Histórico, prévia e relatório

O histórico distingue **Rascunho**, **Agendada**, **Aberta** e **Encerrada**. Rascunhos aparecem no perfil de gestão. A situação de um caderno publicado é calculada a partir da janela. A tela vem com um exemplo publicado para cada um dos cinco marcos anuais.

- **Prévia como aluno** abre uma tentativa de teste com a duração do caderno. A prévia funciona para revisão antes da abertura e pode ser repetida. As respostas confirmadas ficam na memória da prévia. O fechamento do diálogo encerra a simulação. A prévia não registra entregas nos gráficos das escolas.
- **Gerar resultados fictícios** aparece para o perfil de gestão quando o caderno publicado chegou à abertura e ainda não tem resultados. A mesma publicação guarda um único conjunto simulado. Antes da geração, a tela informa que ainda não há registros.
- **Cobertura da rede** compara escolas selecionadas com pelo menos uma entrega e escolas sem entregas. O gráfico por escola alterna **Participação** e **Acertos** e permite filtrar por situação de entrega. A tabela dá os valores exatos do recorte.
- **Participação** divide entregas pelos alunos previstos na escola ou na rede selecionada. **Acertos** divide respostas corretas pela quantidade de questões das provas entregues. Uma escola sem entregas não tem taxa de acertos exibida.
- **Conferir caderno e sondagens** mostra as questões, fontes, imagens, gabarito e os níveis configurados. As estatísticas da rede são simuladas independentemente das respostas da prévia.

## Integração futura com a rede

Para substituir a demonstração por uma aplicação real, autenticar o papel da Secretaria no servidor e verificar seu escopo por rede e escola. Versionar caderno e rubrica, congelar a lista de participantes, impor a janela e a duração pelo servidor e preservar o histórico das entregas. Validar o envio das sondagens, rever o modelo de evidência com a equipe pedagógica e produzir relatórios agregados respeitando os limites de acesso e supressão do [piloto](../tecnico/piloto-curricular.md). Publicar, receber entregas e medir o 2AFM na rede serão operações separadas da demonstração.

## Roteiro de conferência

Com `npm ci` e `npm run dev`, abra [o histórico da Secretaria](http://localhost:3000/secretaria/avaliacoes). O fluxo demonstrativo usa dados do navegador.

1. Confira as cinco etapas e filtre uma delas. Abra um relatório de exemplo, alterne o indicador e filtre as escolas com entregas.
2. Ative a gestão, preencha uma janela de teste e salve um rascunho. Recarregue, reabra o rascunho e confira os campos e a imagem.
3. Tente avançar com três sondagens, complete a quarta e confira o caderno na revisão. Publique na demonstração e abra a prévia.
4. Escolha alternativas com níveis diferentes nas duas dimensões e confira os valores no fim. Se a janela já tiver começado, gere os resultados fictícios e confira o gráfico e a tabela.
5. Em outra sessão sem gestão, abra o editor diretamente e confirme que a tela pede ativação do perfil. Verifique a navegação e a leitura em largura de celular.

Os testes de modelo cobrem o calendário, a validação de sondagens, o mapeamento de níveis e os denominadores do relatório.

```bash
node --import tsx --test src/app/secretaria/_lib/assessment.test.ts
```
