# Piloto curricular e 2AFM

O piloto executa com dados fictícios em PostgreSQL local. Cobre 2º e 5º ano em quatro bimestres e usa o Algoritmo de Análise de Fluência Matemática (2AFM) versão experimental 0.1. O aplicativo comum usa o banco Neon configurado. O [seletor do piloto](../../src/lib/pilot/local.ts) exige o socket local gerado pelo inicializador e desabilita os fluxos do piloto em produção e na Vercel.

## Preparação e carga

Em Linux, usar Bash, Node.js 22, OpenSSL e PostgreSQL com `pg_config`, `initdb`, `pg_ctl`, `createdb` e `psql`. Para gerar a voz local alternativa, instalar Python 3 e a biblioteca eSpeak NG com voz pt-BR. Em sua ausência, o aluno ainda pode usar a voz disponível no navegador.

```bash
npm ci
npm run pilot:local
```

O [inicializador](../../scripts/pilot-local.sh) pede uma senha local de pelo menos dez caracteres para as contas fictícias, cria o banco sem porta TCP, aplica as migrações e serve o Next em [127.0.0.1:3102](http://127.0.0.1:3102/login). A base padrão em `.pilot-local/demo` é reutilizada. `PILOT_TEST=fresh npm run pilot:local` cria uma base nova. As turmas A são destinadas à aplicação durante o ensaio e as turmas B já vêm com provas, revisões e relatórios para os quatro bimestres. As contas e a sequência da demonstração estão no [roteiro integrado](../planejamento/fluencia-bimestral/12-diagnostico-e-ensaio.md).

O [importador](../../src/lib/pilot/catalog.ts) lê o [índice curricular](../planejamento/fluencia-bimestral/09-indice-curricular.md) e as transcrições em `docs/bncc-docs/`. Ele confere resumos SHA-256 e contagem de páginas. Na carga atual são 18 fontes, 61 descritores e 204 ocorrências curriculares. O índice tem formato consumido pelo código e deve acompanhar qualquer revisão formal das fontes.

## Rotas e permissões

| Papel | Páginas e capacidades |
| --- | --- |
| Aluno | `/aluno/atividades` apresenta as avaliações bimestrais e as orientações liberadas. O 2º ano também tem a prática de pagamento **Na papelaria**. Em `/aluno/jogos/vida-matematica`, a matrícula ativa no 2º ou 5º ano seleciona os quatro módulos da série. |
| Professor | `/professor/matriz-curricular` expõe matriz, cobertura, registros formativos, laboratório, apoios e gerenciamento de avaliações das turmas atribuídas. `/professor/fluencia` permite investigar respostas, sondagens e revisões, simular cortes temporariamente, registrar acompanhamento e exportar PDF ou CSV. |
| Coordenação | `/coordenacao/matriz-curricular` permite consultar e organizar o planejamento da escola. `/coordenacao/fluencia` apresenta indicadores agregados e protegidos. |
| Secretaria | `/rede-piloto` apresenta agregados das escolas concedidas à conta, com exportação e registro de decisões. |

Em `/aluno`, o atalho **Minha trilha e avaliações** aparece quando o aluno pode iniciar ou retomar pelo menos uma avaliação dentro do prazo.

Na área do aluno, o menu **Acessibilidade** do piloto fica oculto por padrão. Use **Ctrl + Shift + L** para mostrá-lo ou ocultá-lo durante a apresentação. As preferências e os apoios já aplicados continuam ativos quando o menu é ocultado.

## Avaliações no painel do professor

- **Localizar alunos.** Selecione a turma e o bimestre. A tabela lista os alunos ativos em ordem alfabética. Os filtros por nome e por situação podem ser combinados. A busca aceita parte do nome e ignora acentos. O ícone de interrogação ao lado do filtro explica as situações, incluindo o aviso **Prazo encerrado**, exibido junto à situação da tentativa quando o prazo termina sem entrega.
- **Conferir os acertos.** Um traço indica que ainda não há uma tentativa entregue. Uma entrega sem acertos mostra zero. A tabela conta as respostas corretas da tentativa válida, inclusive as dadas com pista. Na ficha individual, a dimensão Precisão do 2AFM considera as respostas independentes elegíveis.
- **Consultar ou baixar o caderno.** **Ver avaliação** abre um diálogo com questões, gabarito e cobertura curricular. É possível alternar entre a aplicação inicial e a reposição. **Baixar avaliação em PDF** permite selecionar uma dessas aplicações e escolher se o arquivo inclui o gabarito. Após a publicação, a consulta e o PDF usam as questões fixadas para a turma.
- **Abrir a ficha individual.** Clique na linha do aluno para acessar `/professor/matriz-curricular/avaliacoes/[turma]/[bimestre]/[aluno]`. Ali ficam as respostas e sondagens da tentativa válida, a revisão docente, o resultado do 2AFM e as ações de devolutiva e reposição. **Avaliações da turma** volta à lista da mesma turma e do mesmo bimestre.
- **Voltar do diagnóstico.** Em `/professor/fluencia`, a seta ao lado de **Diagnóstico de fluência** volta ao Planejamento. **Abrir avaliações** leva à aba Avaliações. Ambos preservam a turma e o bimestre selecionados.

## Da atividade ao diagnóstico

1. **Prática formativa.** O Vida Matemática tem quatro módulos por série, com uma história existente por módulo. A [liberação diária por habilidade](../produto/vida-matematica.md#liberação-diária-por-habilidade) é uma etapa futura. Registra a primeira escolha e as tentativas das missões. O XP premia a conclusão. A explicação da estratégia, a correção e o XP são sinais de natureza diferente da primeira resposta independente. O laboratório calcula exemplos e fica fora do perfil da prova.
2. **Avaliação bimestral.** Há 16 cadernos, considerando dois anos escolares, quatro bimestres e as formas regular A e de reposição R. Cada caderno tem dois blocos, 10 itens no 2º ano ou 12 no 5º e quatro sondagens. O professor abre a aplicação por 1 a 15 dias. O aluno confirma um item por vez, pode pausar e retomar e precisa estar conectado para avançar. A reposição exige motivo, preserva a aplicação substituída e é oferecida uma vez ao aluno antes da liberação da devolutiva. Consulte [a jornada de aplicação](../planejamento/fluencia-bimestral/11-piloto-aluno-e-avaliacao.md).
3. **Revisão docente.** A precisão usa as primeiras respostas elegíveis, sem pista matemática prévia, e exige ao menos oito respostas e 80% do caderno, todos os eixos e os dois blocos. A leitura do enunciado é um apoio de acesso. Eficiência e flexibilidade são registradas separadamente, com rubricas observadas pelo docente, pelo menos três sondagens, dois blocos e duas famílias. Quando as omissões podem alterar a classificação, a dimensão fica pendente.
4. **Cálculo e devolutiva.** O [motor](../../src/lib/pilot/analysis.ts) usa 25% como sinal de atenção. Os níveis 2 e 3 começam em 50% e 75%. O nível 4 exige mais de 90% e na precisão exige confirmação docente da compreensão. Quando falta uma dimensão, o resultado é **Perfil parcial**. O perfil completo com os três níveis a partir de 3 recebe **Fluência demonstrada no recorte**. O aluno recebe a ação pedagógica liberada. A revisão registra autoria, versão, observações, cortes e resultado.
5. **Relatórios protegidos.** Para a coordenação e a Secretaria, o [agregador](../../src/lib/pilot/report.ts) exige ao menos dez perfis revisados por turma. Em cada dimensão, mostra a parcela nos níveis 3 e 4 se houver pelo menos dez alunos em cada lado da comparação. O retorno agregado tem nome do grupo e percentuais protegidos. A ficha com respostas individuais fica disponível ao docente autorizado. A regra de supressão vale também nas exportações. Decisões registradas e simulações de cortes preservam os resultados oficiais do ensaio.

## Interfaces do servidor

| Método e rota | Responsabilidade |
| --- | --- |
| `POST /api/pilot` | Salvar cobertura, calendário, registros formativos e laboratório conforme o comando e o papel. |
| `POST /api/pilot/exam` | Apoios, publicação, confirmação de respostas, sondagens, entrega, reposição, revisão e devolutiva. |
| `POST /api/pilot/report` | Consulta, exportação CSV/PDF, registro e conclusão de acompanhamento ou decisão da rede. |
| `POST /api/pilot/papelaria` | Primeira escolha da prática de pagamento do 2º ano. |
| `GET /api/pilot/voice` | Áudio pré-gerado de textos fixos autorizados para o aluno. |
| `GET/POST /api/student/games/vida-matematica` | Consultar e confirmar fases, acrescentando evidências curriculares nos capítulos do piloto e na primeira fase original do 5º ano. |

As APIs do piloto retornam indisponibilidade fora do ambiente local. Os contratos de entrada estão em [validation.ts](../../src/lib/pilot/validation.ts), [exam.ts](../../src/lib/pilot/exam.ts) e [report-server.ts](../../src/lib/pilot/report-server.ts).

## Painéis da Secretaria

A [regra da rede e a demonstração de autoria](../produto/avaliacoes-da-secretaria.md) preveem uma avaliação diagnóstica inicial e uma no fim de cada bimestre, sob responsabilidade da Secretaria. As aplicações experimentais publicadas pelo professor no piloto usam seu próprio fluxo de ensaio e revisão.

- **`/secretaria`** é público e usa dados gerados para nove escolas fictícias. Tem filtros, páginas de escolas, aprendizagem, acessos e alertas, e relatórios CSV/PDF do recorte escolhido. A fonte é [src/app/secretaria/_lib/data.ts](../../src/app/secretaria/_lib/data.ts).
- **`/rede-piloto`** exige o papel `SECRETARIAT` e a concessão `PilotGrant`. Usa agregados das avaliações do banco local, filtrados por ano letivo, série e bimestre, e registra acessos, exportações e decisões. O [servidor de relatório](../../src/lib/pilot/report-server.ts) aplica as permissões.

## Verificação e homologação

```bash
npm run test:pilot
npm run pilot:verify
```

O segundo comando prepara um cluster novo, aplica migrações, restaura um dump em outro banco vazio e reproduz as revisões. Requer também `pg_dump`, `pg_restore` e `sha256sum`. Os cortes, itens, critérios de supressão, acessibilidade, privacidade e condições de aplicação precisam de homologação antes de usar dados reais.
