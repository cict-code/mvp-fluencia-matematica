# Guia de execução do backlog de 11/01/2027

Este plano organiza duas frentes do [projeto Fluência Matemática no Jira](https://cictsemed.atlassian.net/jira/software/projects/FM/boards/2), com o máximo de entregas verificadas até **11 de janeiro de 2027**. O código na `main` descreve o comportamento atual. As entregas abaixo são trabalho planejado.

- [FM-1 · Secretaria autenticada com dados e avaliações da rede](https://cictsemed.atlassian.net/browse/FM-1)
- [FM-2 · Fases curriculares do Vida Matemática no 2º ano, 1º bimestre](https://cictsemed.atlassian.net/browse/FM-2)

## Como pegar uma tarefa

1. Leia o ticket, o [AGENTS.md](../../AGENTS.md), este guia e as referências da seção correspondente. Se usar IA, passe a chave do ticket, os caminhos que ela pode editar, os pré-requisitos e os critérios de aceite. Peça que ela verifique a implementação e os testes da branch antes de alterar.
2. Confira se as dependências já foram integradas à `main`. É possível planejar uma tarefa bloqueada. A implementação que consome um contrato compartilhado começa quando esse contrato está na `main`.
3. Confira que sua árvore está limpa. Crie uma branch por ticket a partir de `origin/main`. Troque a chave e a descrição no exemplo.

```bash
git status --short --branch
git fetch origin main
git switch -c fm-123-descricao-curta origin/main
npm ci
npm run dev:test
```

4. Use a base fictícia nova do `dev:test` e as [contas do README](../../README.md#começar-com-dados-fictícios). Crie cenários separados para papéis, escolas e turmas que precisem ser distinguidos. Use a conta certa no navegador e teste também acesso direto a rotas e APIs nas tarefas de autenticação. Mantenha `docs/bncc-docs/` intacta.
5. Em outro terminal, com Node.js 22, rode as verificações abaixo antes de publicar a branch. Acrescente os testes específicos do ticket. Para migrações, valide a criação e a atualização de uma base fictícia. Use o PR para informar a chave do Jira, os cenários executados, o resultado do build e pendências verificáveis.

```bash
npm run lint
npx --no-install tsc --noEmit --incremental false
npm run test:pilot
npm run build
git diff --check
```

Abra o PR com destino à `main`. Se um pré-requisito ou mudança de contrato entrou enquanto você trabalhava, atualize a branch e repita as verificações afetadas. Para dividir o trabalho paralelo, use os limites de arquivos abaixo e concentre mudanças de contrato no ticket que o define. Se dois tickets alterarem o esquema Prisma, coordene a ordem de merge, atualize a branch posterior e valide a sequência das migrações.

## Sequência para o marco

Inicie em paralelo a autorização da Secretaria (SEC-01), o catálogo do jogo (VIDA-01) e o planejamento das 50 fases. Depois de SEC-02, indicadores e avaliações podem avançar em paralelo. Depois de SEC-03, alertas e relatórios podem avançar juntos. Depois do contrato de catálogo, vários desenvolvedores podem integrar conteúdo simultaneamente, cada um na pasta de sua habilidade. Quando precisar priorizar conteúdo, comece pelas ocorrências do primeiro mês do bimestre. Reserve a troca do destino de login para quando o portal estiver pronto para receber a rede.

## Secretaria

### Estado atual

- `/secretaria` tem páginas públicas e dados fictícios. Painel, escolas, uso, aprendizagem e alertas usam `src/app/secretaria/_lib/data.ts`. Exportações estão em `_lib/reports.ts` e `_lib/report-pdf.ts` na mesma área.
- A área de avaliações mostra um editor, histórico e relatório com IndexedDB, gestão simulada e resultados de exemplo. Consulte [o contrato do protótipo](../produto/avaliacoes-da-secretaria.md) e os arquivos `_lib/assessment*.ts` da rota para reaproveitar as regras de formulário.
- `homeForRole` em [auth-routes.ts](../../src/lib/auth-routes.ts) manda `SECRETARIAT` para `/rede-piloto`. O piloto já limita relatórios por `PilotGrant`. `PilotGrant` associa usuário e escola, e não representa permissão para publicar avaliação. O portal deve retirar os atalhos de gestão simulada quando suas páginas passarem a usar a gestão real.

Leituras comuns: [autenticação e provisionamento](../tecnico/autenticacao-e-provisionamento.md), [arquitetura e segurança](../tecnico/arquitetura-e-seguranca.md), [modelo de dados](../tecnico/modelo-de-dados.md), [guia técnico do piloto](../tecnico/piloto-curricular.md) e [identidade visual municipal](../tecnico/redesign-identidade-visual-municipal.md). Use os estilos e componentes atuais como base para as telas dinâmicas.

<a id="sec-01"></a>

### SEC-01 · Proteger o portal e definir concessões ([FM-3](https://cictsemed.atlassian.net/browse/FM-3))

**Pré-requisitos.** Nenhum.

**Responsabilidade.** Matcher em [proxy.ts](../../src/proxy.ts), fronteira de sessão e papel da área e módulo de autorização no servidor. Use `currentUser` ou `requireRole` de [auth.ts](../../src/lib/auth.ts), valide conta ativa e troca obrigatória de senha. Forneça às demais tarefas um contrato para obter as escolas concedidas e consultar capacidades. Reaproveite o modelo de concessões do piloto quando a política de escopo corresponder à rede. Defina e documente como conceder, revogar e auditar a permissão de criar, editar e publicar avaliações. O padrão para um usuário novo é consulta dentro do escopo concedido. Mandar o ID de outra escola pela URL ou pelo formulário nunca amplia a concessão.

**Aceite.** Visitante é encaminhado ao login. Aluno, professor e coordenação não acessam o portal. Dois usuários da Secretaria com concessões e capacidades distintas recebem respostas diferentes. A função de autorização é reutilizável em páginas, APIs, mutações e exportações. Valide o acesso direto e a revogação com sessão já aberta. O contrato trata zero concessões explicitamente. Dados autorizados por usuário ficam fora de caches públicos e do precache do aplicativo.

<a id="sec-02"></a>

### SEC-02 · Integrar escolas, filtros e cobertura curricular ([FM-4](https://cictsemed.atlassian.net/browse/FM-4))

**Pré-requisitos.** SEC-01.

**Responsabilidade.** Crie o recorte comum da área a partir de escolas concedidas e de `School` e `SchoolClass`. Substitua as fontes de lista e detalhe em `/secretaria/escolas` e `/secretaria/escolas/[escola]`. Use IDs persistidos e traduza filtros do portal em um contrato reutilizável para escola, série e período/ano letivo. As duas telas de escolas hoje usam o mesmo `SecretaryDashboard` que as demais áreas. Extraia as telas de escolas para componentes próprios neste ticket. Remova a resolução estática de escola e verifique o recorte antes de consultar ou gerar metadados do detalhe. Mostre cobertura agregada por turma e habilidade a partir de `CurriculumPlacement` e `CurriculumCoverage`. Ausência de registro na ocorrência é Pendente, `PLANNED` é Planejada e `TAUGHT` é Trabalhada. Preserve a diferença entre retomadas em ocorrências diversas.

**Aceite.** Filtros, URLs e detalhe respeitam o escopo e a série. Duas escolas com dados diferentes mostram recortes diferentes. Turma com ocorrências nos três estados é contabilizada corretamente. Uma escola não concedida não é revelada pelo detalhe nem entra no total.

<a id="sec-03"></a>

### SEC-03 · Integrar visão geral, uso e aprendizagem ([FM-5](https://cictsemed.atlassian.net/browse/FM-5))

**Pré-requisitos.** SEC-02.

**Responsabilidade.** Assuma `/secretaria`, `/secretaria/acessos`, `/secretaria/aprendizagem`, o componente de painel e o serviço de indicadores. Combine dados persistidos que tenham definição verificável, como entregas, participação e acertos. Confira [report-server.ts](../../src/lib/pilot/report-server.ts) e [report.ts](../../src/lib/pilot/report.ts) para reutilizar critérios de agregação e supressão. Distinga acesso ao aplicativo, entrega e evidência de aprendizagem. Se a métrica de acesso não tiver fonte adequada, mostre indisponibilidade e registre qual evento falta. Sirva aos tickets de alertas e exportação o mesmo contrato de métricas. Os componentes de alertas e relatórios hoje são montados pelo `SecretaryDashboard`. Entregue pontos de entrada separados para essas áreas neste ticket, deixando os respectivos componentes e suas mutações/geradores para SEC-04 e SEC-05.

**Aceite.** Documente fonte, período, numerador e denominador. O painel mostra estado vazio ou resultado protegido quando a evidência é insuficiente. Valores de um filtro conferem com a base de teste. Pequenos grupos continuam protegidos ao alternar filtros.

<a id="sec-04"></a>

### SEC-04 · Integrar alertas e persistir acompanhamento ([FM-6](https://cictsemed.atlassian.net/browse/FM-6))

**Pré-requisitos.** SEC-03.

**Responsabilidade.** Assuma `/secretaria/alertas` e o componente/serviço dessa área. Produza alertas a partir de critérios explicáveis e dos indicadores de SEC-03. Use identidade estável da ocorrência do alerta e grave status, responsável e data das transições autorizadas. Use `AuditEvent` quando a ação exigir trilha. Preserve filtros e ajudas da interface.

**Aceite.** Dados insuficientes não geram alerta de desempenho. O mesmo alerta não é duplicado ao recarregar. A transição persiste entre sessões e não pode ser registrada fora do escopo. Se alertas passarem ao relatório, entregue um contrato de leitura a SEC-05. SEC-05 pode avançar com os relatórios de painel antes dessa integração.

<a id="sec-05"></a>

### SEC-05 · Exportar relatórios reais da rede ([FM-7](https://cictsemed.atlassian.net/browse/FM-7))

**Pré-requisitos.** SEC-03. A exportação do relatório de alertas usa o contrato entregue por SEC-04.

**Responsabilidade.** Assuma `/secretaria/relatorios` e seus geradores. Use a autorização de SEC-01, os filtros de SEC-02 e os mesmos agregados dos painéis. Reaproveite o PDF e CSV atuais onde forem compatíveis. Gere o documento a partir do recorte autorizado no servidor ou de um DTO agregado já protegido. Teste caracteres e escape de campos em CSV.

**Aceite.** PDF e CSV identificam filtros, período e denominadores e conferem com a tela. Manipular parâmetros não amplia o escopo. Nenhum dado suprimido volta a aparecer no arquivo. Valide o relatório de alertas com estados persistidos junto à entrega de SEC-04.

<a id="sec-06"></a>

### SEC-06 · Persistir criação, histórico e publicação de avaliações ([FM-8](https://cictsemed.atlassian.net/browse/FM-8))

**Pré-requisitos.** SEC-02.

**Responsabilidade.** Assuma `/secretaria/avaliacoes`, o editor `/nova`, persistência de autoria e esquema de caderno/publicação. Use o contrato de acesso de SEC-01 também em criação, atualização, leitura de arquivos e publicação. Preserve a diagnóstica no início do ano, a avaliação no fim de cada bimestre e aplicações extras. Use edição com revisão de rascunho, janela em horário de Brasília convertida no servidor, duração, série, escolas concedidas e público elegível identificável. Aceite questões objetivas, alternativas em quantidade variável, fonte opcional e imagem com descrição e validação de tipo/tamanho. Congele versão, gabarito, rubrica e recorte publicado. Para cada uma das quatro ou mais questões selecionadas, exija uma pergunta objetiva de eficiência e uma de flexibilidade, com nível de 1 a 4 por alternativa.

**Aceite.** Um consultor não cria, edita nem publica via UI ou API. Um autor habilitado não inclui escola de fora da concessão. Publicação inválida é recusada. Imagem e rascunho reaparecem em outra sessão autorizada. Publicação concorrente não duplica aplicação. Forneça a SEC-07 um contrato versionado de aplicação, público e caderno. Preserve a rota de relatório e combine com SEC-08 como abrir o novo caderno pelo identificador publicado. Concentrar o carregamento de autoria no serviço de SEC-06 permite que SEC-08 troque apenas as fontes do relatório. Use [o tutorial do protótipo](../produto/avaliacoes-da-secretaria.md) como referência, e trate históricos fictícios do navegador como exemplos locais.

<a id="sec-07"></a>

### SEC-07 · Receber aplicações e respostas de alunos ([FM-9](https://cictsemed.atlassian.net/browse/FM-9))

**Pré-requisitos.** SEC-06.

**Responsabilidade.** Assuma o fluxo de aluno e o serviço de tentativas da rede. Examine [exam-server.ts](../../src/lib/pilot/exam-server.ts) e [API do piloto](../../src/app/api/pilot/exam/route.ts) para reaproveitar regras de relógio, retomada e correção sem misturar as avaliações do professor com os cadernos da Secretaria. Faça o servidor calcular o menor prazo entre fechamento e duração individual, validar matrícula/público, corrigir respostas sem expor o gabarito e persistir o envio de modo idempotente. Registre o nível por alternativa das sondagens e preserve revisão e suficiência de evidência conforme [a especificação do 2AFM](fluencia-bimestral/05-2afm.md). Disponibilize informações de entrega e correção a SEC-08.

**Aceite.** Alunos elegíveis veem a avaliação somente nas condições previstas. Alunos de outra escola/série não conseguem iniciar mesmo com o ID. Cache, reenvio, duas abas e fechamento do prazo não geram entrega duplicada nem correção a partir de resposta não confirmada. A prova exibe as duas sondagens só nas questões escolhidas. O contrato distingue sinais automáticos da sondagem e nível consolidado de fluência.

<a id="sec-08"></a>

### SEC-08 · Relatório real por avaliação e escola ([FM-10](https://cictsemed.atlassian.net/browse/FM-10))

**Pré-requisitos.** SEC-07.

**Responsabilidade.** Assuma `/secretaria/avaliacoes/relatorio` e seus gráficos. Use público publicado, tentativas válidas e correção real. Diferencie escola sem entrega, avaliação agendada e grupo com amostra protegida. Mantenha tabela e indicador no mesmo recorte. Exiba participação com entregas sobre previstos e acertos com respostas corretas sobre itens elegíveis, de acordo com o caderno e a contabilização definida em SEC-07.

**Aceite.** Compare escolas com nenhuma entrega, entregas parciais e entregas completas. Verifique que taxa de acertos sem amostra não vira zero. Um usuário de uma escola concedida não lê as demais nem infere suas notas pelo total. A prévia do autor fica fora dos indicadores.

<a id="sec-09"></a>

### SEC-09 · Migrar o destino de login da Secretaria ([FM-11](https://cictsemed.atlassian.net/browse/FM-11))

**Pré-requisitos.** SEC-04, SEC-05 e SEC-08, incluindo o aceite das exportações. Esses tickets já dependem da proteção da SEC-01.

**Responsabilidade.** Troque o destino padrão de `SECRETARIAT` em `homeForRole` para `/secretaria` quando a área estiver pronta. Revise login, renovação, senha obrigatória e links de entrada. Preserve o redirecionamento de `/sec/:path*`. Trate `/rede-piloto` como rota de ensaio com o controle existente. Atualize README, AGENTS e a documentação de segurança com o comportamento entregue.

**Aceite.** Login, renovação, troca de senha, acesso direto sem sessão, papel errado e links antigos têm destino correto, sem loops. O primeiro acesso é ao portal autenticado com dados reais autorizados e estados vazios coerentes. A entrega inclui conferência após build com consultor e autor. O ensaio antigo preserva suas concessões.

## Vida Matemática

Use o [guia do Vida Matemática](../produto/vida-matematica.md), o [índice curricular do 2º ano](fluencia-bimestral/09-indice-curricular.md) e a fonte F04, páginas 83 a 86. Para referências visuais, consulte [personagens](../produto/aventura-cotidiano/personagens.md), [sprites](../produto/aventura-cotidiano/sprites.md) e [offline e sincronização](../tecnico/offline-e-sincronizacao.md).

<a id="vida-01"></a>

### VIDA-01 · Definir catálogo extensível para novas fases ([FM-12](https://cictsemed.atlassian.net/browse/FM-12))

**Pré-requisitos.** Nenhum.

**Responsabilidade.** Assuma o contrato do catálogo curricular. Hoje [chapters.ts](../../src/lib/pilot/chapters.ts) agrupa capítulos por série e o cliente escolhe parte deles; a [API do jogo](../../src/app/api/student/games/vida-matematica/route.ts) confere a oferta geral por série. Defina um módulo de dados independente por habilidade, com IDs estáveis para fases e desafios, código BNCC, série de aplicação, bimestre/módulo, ordem 1/2, referências a ocorrências e manifesto de recursos. Use a estrutura existente de fase onde ela couber. Organize a descoberta dos módulos ou reserve ao dono do catálogo a integração de qualquer índice central após os PRs de conteúdo. Documente caminhos e exemplos de metadados. Preserve o catálogo legado e as conclusões já gravadas.

**Aceite.** Um novo pacote de habilidade entra sem editar o motor, o componente de mapa ou a API. O teste do catálogo rejeita chave duplicada, fase fora da série/módulo planejado e referência curricular inválida. Habilidades de mesmo código em outros anos/módulos podem ter ofertas próprias. As fases existentes continuam resolvendo seus IDs.

<a id="vida-02"></a>

### VIDA-02 · Implementar a liberação curricular no servidor ([FM-13](https://cictsemed.atlassian.net/browse/FM-13))

**Pré-requisitos.** VIDA-01.

**Responsabilidade.** Assuma o serviço de oferta e a API. Use [a matrícula](../../src/lib/pilot/enrollment.ts) e `CurriculumCoverage` por `classId`, `academicYear` e `placementId`. O estado `TAUGHT` habilita a oferta para a turma. Para o recorte inicial, repetições do mesmo código no mesmo bimestre apontam para o mesmo par de fases. Registre a ocorrência de origem e preserve a identidade da oferta e sua primeira data mesmo com regravações do status. A cadência diária, o primeiro horário, os dias válidos e o tratamento de correção do status ou mudança de turma devem ser confirmados com o produto antes de habilitar a cadência em uso real. Modele as decisões como política testável, com relógio controlado nos testes.

**Aceite.** Pendente e Planejada não liberam. Duas turmas do mesmo ano podem ter ofertas diferentes. Fases liberadas acumulam se o aluno faltar e ficam disponíveis na ordem do mapa. O servidor valida acesso à oferta e ordem de conclusão, inclusive ao receber sincronização offline. Repetir status, abrir duas abas ou reenviar a conclusão não duplica fases, conclusão ou XP. Valide regressão dos jogos antigos e entregue um contrato de estado do mapa a VIDA-03.

<a id="vida-03"></a>

### VIDA-03 · Integrar mapa e offline à oferta de fases ([FM-14](https://cictsemed.atlassian.net/browse/FM-14))

**Pré-requisitos.** VIDA-02. Use conteúdo de ensaio para verificar o contrato enquanto as fases reais são criadas. Coordene a entrega com VIDA-02: a fase curricular só deve ser habilitada no mapa quando a validação no servidor estiver disponível.

**Responsabilidade.** Assuma [VidaMatematicaGame](../../src/components/vida-matematica-game.tsx), a [página do jogo](../../src/app/(game)/aluno/jogos/vida-matematica/page.tsx) e o [service worker](../../public/sw-vida-matematica.js). Mostre bloqueadas, liberadas e concluídas. Apresente a próxima fase conforme a ordem e preserve as pendentes ao chegar a outro módulo. Prepare assets das fases ofertadas para o uso offline previsto. Escopo do aluno e da turma deve valer também no cache local. A fila conserva tentativas pendentes, e a API mantém autoridade ao sincronizar.

**Aceite.** Teste dois alunos de turmas diferentes, acesso antes/depois de Trabalhada, fases acumuladas, mudança de conexão, troca de conta e envio repetido. A apresentação permanece legível no celular, e uma conclusão confirmada recebe XP uma única vez.

<a id="autoria"></a>

### Autoria dos Jogos 1 e 2 por habilidade

Cada ticket de conteúdo cobre **uma habilidade e duas fases jogáveis**, com IDs distintos e ordem 1/2. O desenvolvedor planeja a proposta e a história com sua IA após ler a descrição curricular oficial da ocorrência. O guia não prescreve trama, respostas, cenário específico nem mecânica da fase. Priorize a ambientação em Itapecuru Mirim, sprites reutilizáveis, desafios calibrados para o 2º ano e **3 a 5 minutos por fase**. Se a fase usar dinheiro em espécie, use imagens reais do acervo [moedas e cédulas](../../src/assets/moedas-e-cedulas) e siga o guia de autoria.

1. Confirme na fonte F04 e na matriz o código, o objetivo, a ocorrência e se é retomada. Preserve o código de origem. Habilidades repetidas no segundo mês compartilham a mesma dupla de fases.
2. Use [o processo de autoria](../produto/vida-matematica.md#como-acrescentar-uma-fase) para levar ao PR objetivo observável, roteiro de cada jogo, desafio, respostas aceitas, pistas e assets usados. Mantenha um roteiro por habilidade em `docs/produto/aventura-cotidiano/` e recursos próprios sob `public/games/vida-matematica/`, em subpastas por código. Respeite o contrato entregue por VIDA-01 para registrar as fases.
3. Planeje em paralelo desde já. Para implementar, parta da `main` com VIDA-01 integrada e edite somente os arquivos da habilidade. Evoluções de componentes, catálogos comuns ou arte compartilhada entram em PR separado do dono do contrato.
4. Rode as duas fases com Souzinha e Mariana no `npm run dev:test`. Confira acerto, erro, pista, conclusão, repetição, legibilidade e movimento reduzido. Teste a oferta completa com VIDA-02 e VIDA-03 integradas. A fase pode ser revisada isoladamente com o fixture de catálogo enquanto a liberação comum está em desenvolvimento.

### Inventário do 2º ano, 1º bimestre

A fonte importada pelo `buildCatalog()` contém **27 ocorrências e 25 códigos distintos**, totalizando **50 fases** neste lote. Códigos `EF01MA` são retomadas previstas para essa turma. M1/M2 nessa tabela são meses do bimestre. A oferta do jogo pertence ao Módulo 1.

| Habilidade | Ocorrências no bimestre (F04) | Jira |
| --- | --- | --- |
| <a id="ef01ma13"></a>`EF01MA13` | M1, p. 83 | [FM-15](https://cictsemed.atlassian.net/browse/FM-15) |
| <a id="ef01ma14"></a>`EF01MA14` | M1, p. 83 | [FM-16](https://cictsemed.atlassian.net/browse/FM-16) |
| <a id="ef01ma16"></a>`EF01MA16` | M1, p. 83 | [FM-17](https://cictsemed.atlassian.net/browse/FM-17) |
| <a id="ef01ma17"></a>`EF01MA17` | M1, p. 83 | [FM-18](https://cictsemed.atlassian.net/browse/FM-18) |
| <a id="ef01ma19"></a>`EF01MA19` | M1, p. 83 | [FM-19](https://cictsemed.atlassian.net/browse/FM-19) |
| <a id="ef01ma01"></a>`EF01MA01` | M1, p. 83 | [FM-20](https://cictsemed.atlassian.net/browse/FM-20) |
| <a id="ef01ma03"></a>`EF01MA03` | M1, p. 84 | [FM-21](https://cictsemed.atlassian.net/browse/FM-21) |
| <a id="ef02ma02"></a>`EF02MA02` | M1, p. 84 | [FM-22](https://cictsemed.atlassian.net/browse/FM-22) |
| <a id="ef01ma04"></a>`EF01MA04` | M1, p. 84 · M2, p. 86 | [FM-23](https://cictsemed.atlassian.net/browse/FM-23) |
| <a id="ef02ma03"></a>`EF02MA03` | M1, p. 84 | [FM-24](https://cictsemed.atlassian.net/browse/FM-24) |
| <a id="ef01ma05"></a>`EF01MA05` | M1, p. 84 | [FM-25](https://cictsemed.atlassian.net/browse/FM-25) |
| <a id="ef01ma06"></a>`EF01MA06` | M1, p. 84 | [FM-26](https://cictsemed.atlassian.net/browse/FM-26) |
| <a id="ef01ma08"></a>`EF01MA08` | M1, p. 84 | [FM-27](https://cictsemed.atlassian.net/browse/FM-27) |
| <a id="ef01ma21"></a>`EF01MA21` | M1, p. 84 · M2, p. 86 | [FM-28](https://cictsemed.atlassian.net/browse/FM-28) |
| <a id="ef02ma22"></a>`EF02MA22` | M1, p. 84 | [FM-29](https://cictsemed.atlassian.net/browse/FM-29) |
| <a id="ef02ma23"></a>`EF02MA23` | M1, p. 84 | [FM-30](https://cictsemed.atlassian.net/browse/FM-30) |
| <a id="ef01ma12"></a>`EF01MA12` | M2, p. 85 | [FM-31](https://cictsemed.atlassian.net/browse/FM-31) |
| <a id="ef02ma12"></a>`EF02MA12` | M2, p. 85 | [FM-32](https://cictsemed.atlassian.net/browse/FM-32) |
| <a id="ef02ma13"></a>`EF02MA13` | M2, p. 85 | [FM-33](https://cictsemed.atlassian.net/browse/FM-33) |
| <a id="ef02ma18"></a>`EF02MA18` | M2, p. 85 | [FM-34](https://cictsemed.atlassian.net/browse/FM-34) |
| <a id="ef02ma19"></a>`EF02MA19` | M2, p. 85 | [FM-35](https://cictsemed.atlassian.net/browse/FM-35) |
| <a id="ef02ma01"></a>`EF02MA01` | M2, p. 85 | [FM-36](https://cictsemed.atlassian.net/browse/FM-36) |
| <a id="ef01ma07"></a>`EF01MA07` | M2, p. 86 | [FM-37](https://cictsemed.atlassian.net/browse/FM-37) |
| <a id="ef02ma06"></a>`EF02MA06` | M2, p. 86 | [FM-38](https://cictsemed.atlassian.net/browse/FM-38) |
| <a id="ef02ma09"></a>`EF02MA09` | M2, p. 86 | [FM-39](https://cictsemed.atlassian.net/browse/FM-39) |

## Dependências no Jira

| Tarefa | Ticket | Pré-requisitos |
| --- | --- | --- |
| [SEC-01](#sec-01) | [FM-3](https://cictsemed.atlassian.net/browse/FM-3) | — |
| [SEC-02](#sec-02) | [FM-4](https://cictsemed.atlassian.net/browse/FM-4) | [FM-3](https://cictsemed.atlassian.net/browse/FM-3) |
| [SEC-03](#sec-03) | [FM-5](https://cictsemed.atlassian.net/browse/FM-5) | [FM-4](https://cictsemed.atlassian.net/browse/FM-4) |
| [SEC-04](#sec-04) | [FM-6](https://cictsemed.atlassian.net/browse/FM-6) | [FM-5](https://cictsemed.atlassian.net/browse/FM-5) |
| [SEC-05](#sec-05) | [FM-7](https://cictsemed.atlassian.net/browse/FM-7) | [FM-5](https://cictsemed.atlassian.net/browse/FM-5), [FM-6](https://cictsemed.atlassian.net/browse/FM-6) |
| [SEC-06](#sec-06) | [FM-8](https://cictsemed.atlassian.net/browse/FM-8) | [FM-4](https://cictsemed.atlassian.net/browse/FM-4) |
| [SEC-07](#sec-07) | [FM-9](https://cictsemed.atlassian.net/browse/FM-9) | [FM-8](https://cictsemed.atlassian.net/browse/FM-8) |
| [SEC-08](#sec-08) | [FM-10](https://cictsemed.atlassian.net/browse/FM-10) | [FM-9](https://cictsemed.atlassian.net/browse/FM-9) |
| [SEC-09](#sec-09) | [FM-11](https://cictsemed.atlassian.net/browse/FM-11) | [FM-6](https://cictsemed.atlassian.net/browse/FM-6), [FM-7](https://cictsemed.atlassian.net/browse/FM-7), [FM-10](https://cictsemed.atlassian.net/browse/FM-10) |
| [VIDA-01](#vida-01) | [FM-12](https://cictsemed.atlassian.net/browse/FM-12) | — |
| [VIDA-02](#vida-02) | [FM-13](https://cictsemed.atlassian.net/browse/FM-13) | [FM-12](https://cictsemed.atlassian.net/browse/FM-12) |
| [VIDA-03](#vida-03) | [FM-14](https://cictsemed.atlassian.net/browse/FM-14) | [FM-13](https://cictsemed.atlassian.net/browse/FM-13) |

Todos os tickets de conteúdo dependem de [VIDA-01](#vida-01) para a integração do código. A revisão conjunta de oferta e mapa depende também de [VIDA-02](#vida-02) e [VIDA-03](#vida-03). Para SEC-05, a dependência de SEC-04 é específica do relatório de alertas.
