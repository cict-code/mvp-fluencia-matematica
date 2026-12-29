# AGENTS.md — Fluência Matemática

## Antes de alterar

- Confira a raiz do repositório, a branch e `git status --short --branch`. Preserve mudanças locais que já existiam e trabalhe nos arquivos do pedido.
- Comece pelo [README de desenvolvimento](README.md) e siga o [índice da documentação](docs/README.md) para o fluxo alterado. Para comportamento atual, confira páginas, APIs, testes e esquema. Documente regras futuras como planejamento e mantenha exemplos e rotas dos guias alinhados ao código.
- Mantenha `docs/bncc-docs/` intacta. É o acervo de fontes curriculares. O [importador](src/lib/pilot/catalog.ts) verifica a integridade das transcrições por hash e número de páginas. Use o [índice curricular](docs/planejamento/fluencia-bimestral/09-indice-curricular.md) para localizar a ocorrência de uma habilidade por série, bimestre e mês.
- Preserve os blocos gerenciados pelo Next.js neste arquivo. Antes de alterar código do framework, leia os guias locais da versão instalada em `node_modules/next/dist/docs/`.

- Para o backlog com marco de 11/01/2027, use o [guia de execução](docs/planejamento/entrega-11-01.md). Cada ticket descreve os arquivos sob sua responsabilidade, dependências, testes e build antes do push. O guia também especifica a migração autenticada de `/secretaria` e a autoria das fases do 2º ano.

## Ambiente, dados e permissões

- Teste o currículo com `npm run dev:test`. Ele usa contas fictícias num cluster local novo, na porta 3102. A base de apresentação de `npm run pilot:local` é persistente. Use um ensaio novo para escrever dados de teste.
- Na aplicação comum, use Neon de desenvolvimento. `DATABASE_URL` é a conexão da aplicação, e `DIRECT_URL` é o destino das migrações. Confirme o ambiente antes de executar migrações, cargas ou rotinas que alterem dados. Guarde credenciais em variáveis de ambiente e mantenha-as fora de arquivos versionados e saídas de ferramentas.
- Faça valer permissões no servidor. Ao mexer em uma página protegida ou API, confira sessão, papel e escopo do recurso, como vínculo de turma, escola ou concessão da Secretaria. O `proxy.ts` participa da navegação, e a autorização do dado pertence à página ou API e à camada de servidor.
- Durante a migração planejada no guia de 11/01/2027, substitua o protótipo público de `/secretaria` nos tickets que assumem cada rota e preserve o redirecionamento de `/sec/`. O [fluxo de avaliações da rede](docs/produto/avaliacoes-da-secretaria.md) usa gestão simulada e grava apenas no navegador. Mantenha `/rede-piloto` no piloto, com autenticação, concessões e proteção dos agregados. Consulte [arquitetura e segurança](docs/tecnico/arquitetura-e-seguranca.md) e [o contrato do piloto](docs/tecnico/piloto-curricular.md).

## Regras de produto

- **Matriz e 2AFM.** Preserve os estados **Pendente**, **Planejada** e **Trabalhada**. A visão da turma reúne situação e total de acertos. A ficha individual reúne respostas, revisão e diagnóstico. O 2AFM é experimental e distingue precisão em respostas independentes, eficiência e flexibilidade. Evidência insuficiente deve continuar explícita. Confira o [fluxo de avaliações](docs/tecnico/piloto-curricular.md#avaliações-no-painel-do-professor) e a [especificação do 2AFM](docs/planejamento/fluencia-bimestral/05-2afm.md).
- **Questões globais.** O autor pode reutilizar seus rascunhos. A publicação, após confirmação, disponibiliza a questão a professores de outras escolas com crédito ao autor. Preserve a cópia independente usada nas atividades e os assuntos personalizados já cadastrados. Consulte [o banco de questões](docs/tecnico/frontend-professor.md#banco-de-questões-globais).
- **Vida Matemática.** O jogo tem mapa próprio e fica separado das atividades e avaliações. Para novas fases curriculares, verifique uma habilidade principal, a dificuldade da série e o alvo de 3 a 5 minutos. Priorize histórias em Itapecuru Mirim, sprites reutilizáveis e o [acervo JPEG de moedas e cédulas](src/assets/moedas-e-cedulas) para desafios com dinheiro em espécie. Preserve os IDs das fases, dos personagens e dos desafios já publicados. Use o [guia de autoria](docs/produto/vida-matematica.md), que distingue os módulos do ensaio da liberação diária planejada por habilidade.
- **Progresso e avaliação.** Em jogos com sincronização offline, mantenha envios pendentes e recompensas idempotentes. Em avaliações do piloto, avance com conexão, preserve a tentativa válida, calcule a correção oficial no servidor e mantenha o gabarito fora dos dados entregues ao aluno. Consulte o [contrato de sincronização](docs/tecnico/offline-e-sincronizacao.md) ao modificar a persistência.

## Interface e apresentação

- Reuse `MunicipalFrame`, `MunicipalBrand`, os ícones e os estilos da [identidade visual](docs/tecnico/redesign-identidade-visual-municipal.md). Escreva em português claro e explique siglas e estados junto ao fluxo.
- Quando uma regra, ação ou filtro precisar de explicação sob demanda, siga o [padrão de ajuda contextual](docs/tecnico/redesign-identidade-visual-municipal.md#ajuda-contextual). Coloque o `circle-question-mark` perto do elemento, com fundo transparente, nome acessível e diálogo que preserva o estado da tela.
- Preserve a navegação compacta no celular, o foco visível e o fechamento por teclado nos diálogos informativos. Mantenha ocultos por padrão os controles de apresentação que usam **Ctrl + Shift + L**, conforme o guia do fluxo.

## Verificação e entrega

- Rode as verificações aplicáveis do [README](README.md#verificar-antes-de-entregar). Use `npm run test:pilot` para alterações de regra do piloto e o navegador para fluxos de interface. Em mudanças de acesso, confira o perfil autorizado e o cenário sem permissão com dados fictícios.
- Confira o diff final, preserve o trabalho paralelo e relate os testes que executou e o que ficou pendente. Trate validação local, commit, push, deploy, migração e homologação pedagógica como etapas distintas. Siga as instruções do pedido para a branch e a publicação.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
