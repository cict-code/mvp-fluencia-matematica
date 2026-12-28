# Da matriz à devolutiva em oito etapas

[Resumo executivo](README.md) · [Como abrir o piloto](#como-abrir-o-piloto) · [Roteiro da reunião](#roteiro-da-reunião)

**Decisão de escopo** · Começar no 2º e no 5º ano. O piloto local cobre a sequência curricular dos quatro bimestres e permite experimentar uma avaliação por período. O laboratório de simulação usa o primeiro bimestre. Consulte o [guia da entrega 04 a 06](11-piloto-aluno-e-avaliacao.md). A equipe pode conferir os vínculos e discutir a interpretação da rubrica sem cadastrar crianças. A avaliação oficial, a homologação do currículo e a publicação dependem das decisões da rede.

| Etapa | Entrega | Situação |
|---|---|---|
| 01 | Banco curricular, fontes e períodos | Primeira versão local com os dois programas |
| 02 | Matriz e acompanhamento da turma | Disponível para professor e coordenação locais |
| 03 | Evidência formativa e motor 2AFM | Duas práticas, observação docente e laboratório com dados fictícios |
| 04 | Experiência do aluno e acessibilidade | Trilha, recursos universais, apoios e leitura local |
| 05 | Vida Matemática por ano | Quatro novos capítulos por ano, com evidências por desafio |
| 06 | Avaliação bimestral e estratégias | Aplicação, reposição, sondagens e revisão no piloto local |
| 07 | Diagnóstico, relatórios e comparação de cenários | Disponível no piloto com perfis revisados e simulação em lote |
| 08 | Ensaio, validação e preparação da reunião | Ensaio técnico local realizado. Homologação da rede pendente |

## 01 · Banco curricular

O [índice](09-indice-curricular.md) liga F01 a F18 às transcrições. O [importador](../../../src/lib/pilot/catalog.ts) confere o prefixo SHA-256 e a contagem de páginas dos arquivos. O banco guarda o hash completo. A [carga local](../../../scripts/seed-pilot.ts) utiliza uma transação e chaves únicas para preservar as relações entre as reinicializações. Somente F04 e F07 geram a distribuição dos conteúdos. Os demais materiais servem de referência. F19 orienta a rubrica e fica fora da distribuição de conteúdos.

| Programa | B1 | B2 | B3 | B4 | Códigos próprios | Códigos de anos anteriores |
|---|---:|---:|---:|---:|---:|---:|
| F04 · 2º ano | 27 | 19 | 17 | 15 | 23 | 14 |
| F07 · 5º ano | 22 | 34 | 31 | 39 | 25 | 30 |

Cada número bimestral conta ocorrências. O mesmo código pode aparecer duas vezes para finalidades diferentes. A chave da ocorrência usa fonte e linha. A tela mostra a página impressa, o mês dentro do bimestre, o eixo, o tema e o objetivo. O código de um ano anterior indica recomposição. O [plano por bimestres](02-bimestres.md) explica a progressão.

- **Correspondência** · Guardar separadamente 33 descritores do 2º e 28 do 5º. O índice registra página e código indicado, e propõe uma pergunta de investigação. As aproximações Saeb do 2º são hipóteses por ordenação temática. No 5º o cruzamento segue o quadro de F11. As etapas focais do material não definem o calendário.
- **Revisão** · D15 do 2º não aponta correspondência direta. D33 indica EF03MA28. A tela sugere investigar EF02MA11 e EF02MA23 respectivamente, preservando a indicação original. D12 e D25 do 2º e D14 do 5º permanecem no catálogo sem ocorrência vinculada. Conferir D23 e D27 do 5º com as matrizes antes de publicar. Consultar a [análise de fontes](01-fontes.md).
- **Aceite** · Reimportar em uma base de teste sem duplicações, conferir amostras de cada bimestre com a formadora e explicar as divergências. Para substituir documentos ou corrigir a tabela de relações, criar versão nova da matriz e migrar vínculos deliberadamente. A carga atual não atualiza uma edição usada, nem sincroniza automaticamente alterações no índice.

## 02 · Planejamento da turma

Em **Matriz curricular**, escolher turma e bimestre. Buscar uma habilidade, um descritor ou uma prática pelo nome, combinar mês, eixo e situação e expandir uma ocorrência. A tela informa a origem e sugere perguntas quando há relações cadastradas. A papelaria e os novos capítulos são sinalizados na matriz.

O professor vinculado pode registrar planejada, trabalhada ou voltar a pendente. A chave é turma, ano letivo e ocorrência. A barra divide trabalhadas pelo total do bimestre, mesmo ao filtrar. A ausência de lançamento significa pendente. Observações permanecem no histórico mesmo se o planejamento mudar.

A coordenação acompanha a cobertura das turmas da escola e edita as datas dos quatro períodos. A alteração vale para toda a escola naquele ano. O servidor verifica limites do ano, ordem e sobreposição. O calendário inicial é ilustrativo e não abre nem encerra uma prova. A aba de apoios permite à coordenação identificar a matrícula e administrar os recursos. As observações individuais e revisões permanecem na área docente.

**Aceite** · Confirmar que mudar uma ocorrência não muda outra turma, outro mês ou bimestre. Tentar uma escrita com professor sem vínculo, com aluno e com ocorrência de outro ano. Validar o calendário escolar e decidir se a rede precisa de exceções por escola ou turma.

## 03 · Coleta e 2AFM experimental

### Prática formativa

| Origem | O que entra no histórico do professor | Como interpretar |
|---|---|---|
| Na papelaria · 2º, B1/M1, EF01MA19 | Primeira opção confirmada, acerto e estratégia opcional declarada | Retomada sobre pagamento exato. O relato dá uma pista para conversa |
| Vida Matemática · 5º, feira, B1 | Primeira escolha, acerto inicial, tentativas e tempo da primeira resposta por desafio | Custo das maçãs em EF04MA06, soma em EF04MA03 e troco em EF04MA25. As duas perguntas narrativas ficam de fora |
| Observação na matriz | Aluno, ocorrência, resposta inicial ou pista anterior, método e rubricas opcionais | O professor registra somente o que pôde observar. Cada novo envio intencional representa uma oportunidade diferente |

A papelaria apresenta cédulas e moedas esquemáticas de uso didático. A escolha é corrigida no servidor. A feira usa a sequência validada pelo jogo e grava as evidências na transação da conclusão. Uma nova tentativa indica que houve correção no percurso. Não é possível saber se o aluno leu a pista. Um primeiro erro seguido de acerto continua sendo um erro inicial. O tempo informado pelo dispositivo é contextual e não determina nível. Nenhuma prática concede nota bimestral.

Em **Evidências**, a fração conta acertos iniciais entre respostas independentes confirmadas. Uma pista antes da resposta, uma ausência ou método não informado não vira erro. A consulta mostra até 50 registros recentes por turma, com filtro por estudante dentro desse conjunto. Uma opção do jogo ou relato da criança não preenche sozinho as rubricas. Os novos capítulos também alimentam esse histórico. Outros jogos e tarefas livres aguardam mapeamento.

### Simulação de uma avaliação

Em **Laboratório 2AFM** selecionar a série pela turma. O cenário fictício segue a [forma B1](04-avaliacao.md) com 10 ou 12 respostas, dois blocos e quatro sondagens. Mudar respostas, observações, confirmação de compreensão ou cortes. Ver lado a lado o nível atual e a referência inicial para cada dimensão. O servidor valida o formato e recalcula o resultado antes de salvar a versão, entradas e saídas. As últimas dez simulações do autor podem ser reabertas pelo ano correspondente. Os cortes são privados do cenário.

1. **Precisão** usa a proporção de acertos iniciais elegíveis, com no mínimo oito respostas e 80% do previsto, ambos os blocos e todos os eixos da forma. Uma correção pendente bloqueia a precisão. Acima de 90% exige confirmação de compreensão.
2. **Eficiência** descreve como executou a estratégia. **Flexibilidade** descreve alternativas, adaptação e justificativa. Cada dimensão exige três observações em dois blocos e duas famílias. Calcular a proporção das observações que atingiram pelo menos 2, 3 e 4. Verificar do nível mais alto para o mais baixo.
3. **Cortes provisórios** usam 50% e 75% inclusivos, acima de 90% estrito e até 25% como sinal de prioridade no nível inicial. Se preencher as omissões com os extremos mudar o nível, pedir revisão. A síntese só indica fluência neste recorte quando os três níveis são conhecidos e pelo menos 3. Não há média geral.
4. **Exemplo de discussão** · No 2º ano, 9/10 dá precisão 3. Eficiência [3,3,4,2] tem três observações em quatro pelo menos consolidadas e dá nível 3. Flexibilidade [2,3,2,1] dá nível 2. Elevar o corte de 75 para 76 muda a eficiência para 2. Ocultar duas observações de flexibilidade torna o perfil parcial. Discutir o tamanho da amostra antes de fixar qualquer corte.

A [rubrica detalhada](05-2afm.md) descreve os casos e limites. O [cálculo em TypeScript](../../../src/lib/pilot/analysis.ts) é determinístico. A mesma função permite prévia no navegador e recálculo no servidor. Não há treinamento de modelo nem dados individuais no laboratório. A homologação deve incluir dupla correção independente, concordância por dimensão, análise de barreiras de acesso e casos contestados.

## 04 · Experiência do aluno e acessibilidade

Organizar a entrada por ano e bimestre, com progresso, treino sem pressão, texto curto, alvos grandes, leitura repetível e alternativas a arrastar. A coordenação e a equipe responsável pela inclusão devem definir apoios necessários, quem pode vê-los e como revisar o registro. Aplicar [inclusão e dados](06-inclusao-e-dados.md) antes de coletar dados sensíveis. Nenhum campo clínico foi adicionado ao piloto.

**Narração** · O piloto tenta a voz brasileira local do navegador e depois os arquivos sintetizados no computador da demonstração. Só fala textos fixos a pedido. Se não houver voz compatível, mantém o enunciado e indica a indisponibilidade. Para ampliar, comparar Bark com outra voz local e gravação humana em um lote curto. Incluir valores em reais, horas, pausas e alternativas sem revelar a solução. Conferir termos de uso, custo de geração e compreensão com professores. Gerar antes da aula, revisar o áudio, vincular ao hash do enunciado, guardar transcrição e distribuir com a atividade offline. Nunca enviar nomes ou respostas a um gerador.

**Aceite** · Completar uma missão por teclado, toque e tecnologia assistiva, em tela estreita, com e sem áudio. Repetir sem internet e verificar que os apoios não alteram a rubrica.

## 05 · Vida Matemática por ano

Criar um mapa de quatro capítulos por série com as personagens existentes. Para o 2º, começar com coleções, localização e dinheiro ilustrado. No 5º, rever a feira e a padaria à luz do [mapa dos jogos](03-jogos.md). Cada desafio recebe ocorrência, versão, alternativas, correção e uma justificativa do vínculo. Separar perguntas de leitura. Preservar progresso e XP anteriores por versão, inclusive ao retomar offline.

**Aceite** · O mesmo personagem abre percursos diferentes por série. Confirmar retomada de missão, não duplicação de recompensa, pistas e exclusão de itens sem vínculo.

## 06 · Avaliação bimestral

Com o calendário confirmado, preparar uma forma reservada por série e período. Revisar cada item, distratores, imagens e áudio. Registrar publicação, matrícula elegível, versão congelada, janela, pausas, apoios, entrega idempotente e correção. Oferecer sondagens do tipo “Mostre de outro jeito” sem exigir escrita de quem ainda está em alfabetização. Separar estratégia declarada da demonstrada e da codificação humana.

**Aceite** · Testar envio repetido, ausência, expiração, interrupção, item anulado e revisão. Não liberar níveis com pendência. Decidir com a rede a regra de recuperação e o tratamento de prova sem conexão antes da aplicação.

## 07 · Diagnóstico, relatórios e simulador

[Como testar as oito etapas e conferir o ensaio](12-diagnostico-e-ensaio.md).

Integrar o perfil homologado ao painel do professor. Mostrar período, dados observados, cobertura, versão, dimensão a apoiar e ação pedagógica. Abrir a evidência antes de concluir que existe uma dificuldade. Na coordenação e na Secretaria, trabalhar com agregados autorizados e suprimir grupos pequenos. Definir as exportações por perfil, registrar acesso e separar o material público fictício.

**Aceite** · Reproduzir uma etiqueta a partir dos registros, comparar cenários em lote sem reescrever histórico, testar exportações e verificar que a revisão de uma regra não altera diagnósticos passados.

## 08 · Ensaio e validação

Preparar turmas sintéticas com trajetórias variadas, equipamentos da rede e roteiro reserva. Medir conclusão, recuperação de falhas, sincronização repetida, legibilidade e tempo de resposta. Registrar decisões com responsável, data, versão e critério de aceite. Realizar homologação isolada, ensaiar restauração e obter aprovação antes de qualquer migração operacional. Ver [arquitetura](07-arquitetura.md) e [implantação](08-implantacao.md).

**Aceite** · O grupo consegue explicar a origem de um item, distinguir prática de prova, justificar ou contestar uma etiqueta e identificar as decisões ainda abertas. Os slides ficam para outra entrega.

## Como abrir o piloto

Usar Linux, Bash, Node 22, dependências do projeto instaladas, OpenSSL e PostgreSQL local com `pg_config`, `initdb`, `pg_ctl`, `createdb` e `psql`. Testado com PostgreSQL 17. Executar na raiz como usuário comum. Se as dependências ainda não estiverem instaladas neste checkout, executar `npm ci` antes.

```bash
npm run pilot:local
```

Definir no terminal uma senha de demonstração com pelo menos 10 caracteres. Não reutilizar a senha da escola. A senha vale para as contas fictícias abaixo e é redefinida a cada inicialização. Abrir [login local](http://127.0.0.1:3102/login). Manter o terminal aberto. Usar perfis de navegador separados para professor e aluno ou sair de uma conta antes de entrar em outra.

| Perfil | Identificação | Tela após entrar |
|---|---|---|
| Professor | `professor@piloto.test` | [Matriz e laboratório](http://127.0.0.1:3102/professor/matriz-curricular) |
| Coordenação | `coordenacao@piloto.test` | [Calendário e cobertura](http://127.0.0.1:3102/coordenacao/matriz-curricular) |
| Aluna do 2º | `ITA2026.0002` | [Atividades](http://127.0.0.1:3102/aluno/atividades) |
| Aluno do 5º | `ITA2026.0005` | [Vida Matemática](http://127.0.0.1:3102/aluno/jogos/vida-matematica) |
| Secretaria | `secretaria@piloto.test` | [Rede e decisões](http://127.0.0.1:3102/rede-piloto) |
| Professor sem vínculo | `visitante@piloto.test` | Teste de ausência de turmas |

O [inicializador](../../../scripts/pilot-local.sh) cria um banco exclusivo, sem porta TCP, em `.pilot-local/demo`, pasta ignorada pelo Git. As URLs do Prisma são definidas pelo processo antes das migrações. O aplicativo usa o adaptador PostgreSQL por socket privado. O Next atende somente em 127.0.0.1. O comando recusa ambiente de produção ou Vercel. Não executar comandos de migração avulsos, que podem usar o ambiente habitual do projeto. Não iniciar outra cópia do Next no mesmo diretório.

Encerrar com **Ctrl+C**. O banco para e mantém os lançamentos. Para ensaiar sem consumir as tentativas da demonstração, usar `PILOT_TEST=1 npm run pilot:local` e um perfil de navegador separado, pois Vida Matemática também usa armazenamento do navegador. A base de teste pode conter tentativas da verificação técnica. Apenas reiniciar o servidor não limpa uma tentativa. A aplicação comum mantém as entradas do piloto desativadas.

### Verificação técnica

- Rodar `npm run test:pilot` fora do processo local para conferir fontes, faixas, omissões, rubricas, vínculos da feira e pagamento. Executar `npx --no-install tsc --noEmit` com o servidor parado. Para verificar o build, usar um ambiente de teste isolado das credenciais de operação. A compilação não publica o sistema.
- A API valida origem, sessão, perfil, escola, turma ativa, matrícula, grade e formato. A coordenação pode editar o período, o professor vinculado altera cobertura e observações e cada perfil autorizado guarda suas simulações. Os comandos da matriz registram autoria e evento de auditoria. O histórico de jogo usa a conclusão existente. Cada envio da papelaria tem uma chave estável por aluno e versão.
- Antes de ampliar o piloto, acrescentar paginação do histórico, revisão dos lançamentos, vigência das versões, trilha de alterações do calendário e cobertura, processamento de lotes e reconciliação de envios offline. As tabelas acompanham o schema Prisma, mas a migração deste trabalho destina-se somente ao banco local nesta etapa.

## Roteiro da reunião

1. **Origem do conteúdo, 2 minutos.** Abrir o 2º ano, primeiro bimestre. Buscar EF01MA19, expandir e conferir F04, página 83. Mostrar por que é retomada. Marcar como planejada. Trocar para o 5º e pesquisar “feira”.
2. **A criança resolve, 3 minutos.** No perfil da aluna, abrir a papelaria, escolher um grupo e, se quiser, indicar o método. No 5º ano, para reproduzir o exemplo antigo, abrir Histórias anteriores, errar o custo das maçãs uma vez e terminar a feira. Para a trilha nova, usar A feira e a entrega. Se o tempo for curto, deixar a missão concluída antes da reunião.
3. **O professor interpreta, 2 minutos.** Voltar ao professor e atualizar a página. Abrir Evidências em cada turma. Se houve apenas aquele erro na feira, mostrar 2/3 de acertos iniciais no roteiro clássico ou 4/5 na versão nova, com os demais registros isolados. Registrar uma observação de eficiência na matriz e deixar flexibilidade sem observação. Pedir ao grupo um exemplo de comportamento que justificaria preencher esse campo.
4. **A rede decide, 3 minutos.** Abrir o laboratório do 2º ano. Testar o exemplo de 75 para 76 e retirar observações. Salvar o cenário. Registrar a decisão sobre os cortes, o número de sondagens, as correspondências em revisão, a narração e as datas do primeiro bimestre. Nomear o responsável pedagógico por cada validação.
