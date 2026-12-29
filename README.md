# Fluência Matemática

Plataforma web de prática de matemática para escolas municipais. Alunos jogam, fazem as atividades da turma e acompanham seu progresso. Professores organizam o ensino, publicam atividades e consultam diagnósticos. A coordenação acompanha indicadores da escola.

O projeto usa **Node.js 22, Next.js com App Router, TypeScript e Prisma**. A aplicação comum usa PostgreSQL no Neon. O piloto curricular usa um banco PostgreSQL local com dados fictícios e reúne planejamento, avaliações bimestrais, devolutivas e o Algoritmo de Análise de Fluência Matemática (2AFM), em versão experimental para o 2º e o 5º ano.

## Começar com dados fictícios

Para conhecer o fluxo do professor e do aluno, use o piloto local. Em Linux, tenha Node.js 22, Bash, OpenSSL e as ferramentas do PostgreSQL (`pg_config`, `initdb`, `pg_ctl`, `createdb` e `psql`). Python 3 e eSpeak NG são opcionais para preparar a narração alternativa.

```bash
npm ci
npm run dev:test
```

Escolha uma senha local de pelo menos dez caracteres e abra [o login do piloto](http://127.0.0.1:3102/login). As contas abaixo usam a senha escolhida na inicialização.

| Papel | Identificação |
| --- | --- |
| Professor | `professor@piloto.test` |
| Aluno do 2º ano | `ITA2026.0002` |
| Aluno do 5º ano | `ITA2026.0005` |
| Coordenação | `coordenacao@piloto.test` |
| Secretaria | `secretaria@piloto.test` |

Cada execução de `npm run dev:test` cria um ensaio novo em `.pilot-local/ensaio.*`. Use `npm run pilot:local` para continuar na base padrão de apresentação em `.pilot-local/demo`. As turmas **A** servem para ensaiar uma publicação e as turmas **B** já têm avaliações e diagnósticos preenchidos. Use [o roteiro de ensaio](docs/planejamento/fluencia-bimestral/12-diagnostico-e-ensaio.md) e [o guia técnico do piloto](docs/tecnico/piloto-curricular.md) para acompanhar o fluxo entre os perfis.

## Executar a aplicação com Neon

Crie `.env` com base em [`.env.example`](.env.example). Configure `DATABASE_URL` e `DIRECT_URL` para o mesmo banco **de desenvolvimento** e defina uma `JWT_SECRET` local. A aplicação usa `DATABASE_URL`. Confira o destino de `DIRECT_URL` antes de aplicar migrações.

```bash
npm ci
npm run db:generate
npm run db:migrate
npm run dev
```

Abra [o login local](http://localhost:3000/login). Para criar a primeira escola e suas contas de teste, siga o [guia de provisionamento](docs/tecnico/autenticacao-e-provisionamento.md#provisionar-no-ambiente-comum). As rotas experimentais do piloto exigem o inicializador local.

## Fluxos principais

| Rota | Para que serve |
| --- | --- |
| `/aluno` | Acompanha progresso, ranking e atividades. No piloto, o atalho de avaliação aparece quando há uma tentativa dentro do prazo que o aluno pode iniciar ou retomar. |
| `/aluno/vitrine` e `/aluno/jogos/vida-matematica` | Vitrine de jogos e mapa do Vida Matemática, com quatro módulos curriculares no piloto. O jogo também tem atalhos no menu lateral, no centro da barra inferior e no Início em telas maiores. |
| `/professor/banco-de-questoes` | Cria, filtra e reutiliza questões próprias. O professor pode manter um rascunho privado ou confirmar a publicação para outras escolas, com autoria identificada. |
| `/professor/matriz-curricular` | No piloto, registra o trabalho por habilidade e acompanha as avaliações por turma e bimestre. O professor pode consultar os cadernos, baixar o PDF e abrir a ficha individual. |
| `/professor/fluencia` | No piloto, consulta diagnósticos, respostas e sondagens, com exportação e acompanhamento. |
| `/coordenacao` | Indicadores, relatórios, alertas, usuários e turmas da escola. |
| `/secretaria` e `/secretaria/avaliacoes` | Portal público com escolas fictícias e [protótipo de avaliações da rede](docs/produto/avaliacoes-da-secretaria.md). Endereços em `/sec/` redirecionam para a nova rota. |
| `/rede-piloto` | Painel local da Secretaria com acesso autenticado aos agregados autorizados. |

O **Vida Matemática** é uma prática do dia a dia. A área **Atividades** reúne as propostas da turma e as avaliações. O mapa por módulos e as histórias atuais já podem ser usados no ensaio. A [liberação diária de novas fases por habilidade marcada como **Trabalhada**](docs/produto/vida-matematica.md#liberação-diária-por-habilidade) é a próxima evolução curricular. O guia do jogo também descreve [como escrever novas fases](docs/produto/vida-matematica.md#como-acrescentar-uma-fase), com cenários de Itapecuru Mirim e reaproveitamento de sprites e imagens de dinheiro.

## Onde começar uma alteração

| Local | O que procurar |
| --- | --- |
| [`src/app/`](src/app) | Páginas, layouts, rotas de API e manifesto. Os grupos `(auth)` e `(game)` organizam os arquivos. |
| [`src/components/`](src/components) e [`src/lib/`](src/lib) | Interface, regras de domínio, sessão, acesso a dados e código do piloto em `pilot/`. |
| [`prisma/`](prisma) e [`scripts/`](scripts) | Esquema, migrações, provisionamento, dados fictícios e verificações. |
| [`src/assets/`](src/assets) e [`public/games/`](public/games) | Imagens da interface, acervo de moedas e cédulas, sprites e recursos das partidas. |
| [`docs/`](docs/README.md) | Regras de produto, currículo, contratos técnicos e roteiros de teste. |

Leia as [orientações para contribuidores](AGENTS.md) antes de editar. Consulte a [arquitetura e os limites de acesso](docs/tecnico/arquitetura-e-seguranca.md) e o [padrão de ajuda contextual](docs/tecnico/redesign-identidade-visual-municipal.md#ajuda-contextual) quando a alteração envolver permissões ou interface.

Para trabalhar nas tarefas da Secretaria e do Vida Matemática, consulte o [guia de execução do backlog de 11/01/2027](docs/planejamento/entrega-11-01.md). Ele reúne os links do Jira, a ordem de integração, as regras de autoria e os testes por tarefa.

## Verificar antes de entregar

```bash
npm run lint
npx --no-install tsc --noEmit --incremental false
npm run test:pilot
```

Para verificar carregamento, migrações e restauração do piloto, use `npm run pilot:verify`, que cria e restaura um banco fictício separado. Para checar o empacotamento, use `npm run build`. Em mudanças de interface, abra o fluxo com o perfil correto e confira também em largura de celular. Anote o ambiente e os testes que você conseguiu executar.
