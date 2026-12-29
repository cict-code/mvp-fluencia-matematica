# Identidade visual municipal do Fluência Matemática

Branch local `redesign/identidade-visual-municipal`, criada de `codex/planejamento-bncc-2afm` em `cc6684c`. Escopo de apresentação e acessibilidade. Esta revisão cobre 43 rotas de página, das quais 40 têm conteúdo estável. As outras três encaminham o usuário ou renovam a sessão.

## 1. Diagnóstico inicial

A aplicação usa Next.js 16.4.6 com App Router, React 19.3, TypeScript, estilos globais, CSS por área e CSS Modules no piloto. Os menus, tamanhos de cartões, cores e formulários variavam de um perfil para outro. No notebook, ilustrações grandes e títulos repetidos empurravam filtros e dados úteis para baixo. No celular, tabelas e fileiras de botões podiam alargar a página inteira.

Nos testes de uso, os principais pontos de atenção foram a localização da próxima atividade do aluno, a leitura dos recortes dos indicadores, a distinção das ações de cada linha e o destino do foco ao fechar formulários sobrepostos. As capturas de referência foram feitas antes das mudanças com dados de ensaio.

## 2. Conceito visual

O azul identifica a plataforma e as ações principais. As páginas de gestão começam pelo título, pelas decisões disponíveis e pelo recorte dos dados. As faixas de indicadores aproximam valores comparáveis. A área do aluno mantém personagens, medalhas e ilustrações como pistas para reconhecer os jogos, com menos elementos competindo com as instruções. A tela de acesso usa a marca branca que já estava na pasta de recursos e a ilustração original.

## 3. Sistema visual

| Elemento | Aplicação |
| --- | --- |
| Azul `#1A5493` e branco `#FFFFFF` | Navegação, ação principal e superfícies de leitura. Contraste de 7,68 para 1 entre as duas cores. |
| Verde `#086943` | Confirmações e indicadores positivos. Contraste de 6,75 para 1 sobre branco. |
| Amarelo `#FFC933` | Seleção e destaques pontuais. Texto `#152D45` sobre amarelo atinge 9,14 para 1. |
| Azul claro `#DDF0FA` | Contexto, instruções e seleção suave. Azul institucional sobre esse fundo atinge 6,56 para 1. |
| Neutros e estados | Fundo `#F3F6F9`, texto `#152D45`, apoio `#50647A`, borda de campo `#778B9F`, erro `#A62739`. Estados combinam cor com texto, ícone ou contorno. |
| Tipografia e ritmo | Segoe UI com fontes de sistema como alternativa, título principal de 24 a 32 px, números tabulares nos indicadores, espaço de seção de 20 px, raios de 8 e 12 px. |
| Estrutura | `MunicipalFrame` reúne atalhos, navegação, escola, conta e área principal. `MunicipalBrand` usa o mesmo símbolo em todas as áreas. `AccessPage` reúne o acesso e a troca de senha. |
| Interação | Foco visível, campos rotulados, botões com estados distintos, transições curtas e preferência de movimento reduzido. `ModalLayer` e `useModalRef` usam o diálogo nativo para conter e devolver o foco. |
| Adaptação | Conteúdo limitado a 1.560 px na estrutura principal. Menu lateral dá lugar à navegação inferior em telas pequenas. Filtros podem se empilhar e tabelas grandes têm rolagem própria. |

### Ajuda contextual

Use **ajuda contextual** quando o significado de um filtro, a finalidade de uma área ou o efeito de uma ação puder gerar dúvida. Posicione o botão junto ao elemento explicado. Para explicar uma página, coloque-o ao lado do título. Para explicar um controle ou uma ação, coloque-o ao lado do campo ou do botão correspondente.

- **Botão.** Use o ícone `circle-question-mark` do componente `Icon`, com fundo transparente, área de toque confortável e foco visível. O botão deve ter `type="button"`, `aria-haspopup="dialog"` e um nome acessível específico, como “Entender as situações da avaliação”.
- **Diálogo.** Use `ModalLayer` com título claro, botão de fechar e suporte a Escape. Ao fechar, devolva o foco ao botão de ajuda e preserve os filtros, a navegação e os valores já preenchidos. O conteúdo deve caber em telas pequenas, com rolagem no diálogo quando necessário.
- **Texto.** Explique primeiro para que serve a funcionalidade. Inclua o que acontece ao usá-la, quem tem acesso ou o que cada situação significa, conforme a dúvida. Prefira frases curtas e um exemplo concreto quando ajudar. Use um único diálogo para uma explicação breve. Guias com várias etapas, como o do Planejamento, podem usar slides com controles de navegação.
- **Confirmações.** Quando uma ação exigir confirmação, descreva o efeito também no diálogo da própria ação. A ajuda contextual é consultada sob demanda e pode ser aberta sem executar a ação.

| Exemplo no projeto | O que a ajuda explica |
| --- | --- |
| Planejamento da matriz curricular | Para que serve a lista de habilidades, o significado dos estados e por que manter os registros atualizados. |
| Filtro **Situação da avaliação** | O significado de cada situação e do aviso de prazo encerrado. |
| Ação **Criar questão global** | Como reutilizar questões, quem pode acessá-las e como o crédito aparece após a publicação. |

## 4. Cobertura por rota

A coluna funcional registra o que foi exercitado. **Leitura** indica abertura com o perfil correspondente e conferência do conteúdo visível. **9 larguras** indica medição do documento nas nove larguras pedidas. **Inspecionada** indica revisão de capturas da área visível em computador e celular. A cobertura dos diálogos e estados condicionais é amostral. Nas rotas dinâmicas, os colchetes identificam o parâmetro da página.

| Rota | Perfil | Finalidade e funções disponíveis | Problema e mudança de interface | Redesign | Responsividade | Teste funcional | Inspeção visual |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | Público | Encaminhar ao início e respeitar a sessão | Sem conteúdo próprio, mantido o redirecionamento | Destino mantido | Não se aplica | Sem sessão → login | Sem tela |
| `/login` | Público | Identificar, revelar senha e entrar | Chamada competia com os campos. Marca, acesso e orientação de recuperação separados | Aplicado | 9 larguras | Validação, senha e entrada | Inspecionada |
| `/alterar-senha` | Primeiro acesso | Informar senha atual, nova e confirmação | Tela destoava do acesso. Hierarquia única, requisitos junto ao campo e erro em destaque | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/renovar` | Sessão | Renovar e retornar ao destino | Mensagem avulsa. Estado anunciado com identidade da plataforma | Estado atualizado | Transitório | Sem sessão → login | Só código |
| `/admin` | Administração | Identificar a conta e sair | Texto sem contexto. Aviso de área em construção com ação de saída | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/aluno` | Aluno | Acessar trilha, missão, XP, patente e histórico | Dois banners empilhados ocultavam o progresso. Destaques lado a lado e resumo compacto | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/aluno/atividades` | Aluno | Trilha, avaliação, papelaria, atividades, agendadas e histórico | Controles de apoio pouco evidentes. Seleção do bimestre, foco e leitura dos valores das cédulas | Aplicado | 9 larguras | Apoios e restauração | Inspecionada |
| `/aluno/vitrine` | Aluno | Consultar jogos, bloqueios e atividades disponíveis | Destaques competiam com a galeria. Entrada da aventura e ações dos jogos alinhadas | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/aluno/perfil` | Aluno | Ver dados, personalizar avatar e consultar patentes | Seleção pequena. Controles maiores, contorno e feedback existente de gravação | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/aluno/ranking` | Aluno | Consultar posição, pódio e classificação da turma | Faixa excessiva. Posição compacta e linha própria marcada. Pódio revisto em código | Aplicado | 9 larguras | Sem XP | Inspecionada |
| `/aluno/jogos/contra-o-tempo/[id]` | Aluno | Abrir desafio, responder, ver tempo e resultado | Fundo chamativo e mascote em movimento. Instruções, tempo e ação com alto contraste | Aplicado | 9 larguras | Abertura | Inspecionada |
| `/aluno/jogos/tabuada-flash/[id]` | Aluno | Praticar operações, verificar e ver retorno | Controles pequenos e fundo ruidoso. Área de resposta e ação de verificação destacadas | Aplicado | 9 larguras | Primeira questão | Inspecionada |
| `/aluno/jogos/roleta-matematica` | Aluno | Iniciar, girar, responder e conferir correção | Brilhos e controles densos. Arena azul, ação amarela e teclado legível | Aplicado | 9 larguras | Abertura | Inspecionada |
| `/aluno/jogos/vida-matematica` | Aluno | Mapa, personagens, fases, som e progresso | Contraste baixo no mapa. Estados acessíveis, cabeçalho e ações, arte preservada | Aplicado | 9 larguras | Mapa | Inspecionada |
| `/professor` | Professor | Encaminhar ao painel | Sem tela própria. Destino mantido | Destino mantido | Não se aplica | Professor → painel | Sem tela |
| `/professor/dashboard` | Professor | Escolher turma, período, metas, alunos, Tabuada Flash e exportações | Banner e indicadores grandes. Filtros agrupados, comparação compacta, gráficos e diálogo com foco | Aplicado | 9 larguras | Abas e diálogo | Inspecionada |
| `/professor/roleta-matematica` | Professor | Filtrar por turma, aluno e período, consultar erros e tempos | Cabeçalho excessivo e tabelas pequenas. Filtros flexíveis, segmentos e tabelas com rolagem local | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/professor/atividades` | Professor | Criar, buscar, filtrar, paginar e abrir atividade | Tabela ampliava a página. Rótulos permanentes, faixa de totais e rolagem local | Aplicado | 9 larguras | Lista com exemplos | Inspecionada |
| `/professor/atividades/novo-quizz` | Professor | Escolher turma, datas e questões, abrir banco e publicar | Grade muito larga e painel sem gestão de foco. Largura limitada e gaveta com foco contido | Aplicado | 9 larguras | Gaveta | Inspecionada |
| `/professor/atividades/novo-tabuada-flash` | Professor | Configurar operações, tabuadas, níveis, datas e prévia | Arte e ações fixas disputavam espaço. Título compacto e rodapé no fluxo | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/professor/atividades/[id]` | Professor | Consultar questões, entregas, relatório e ações condicionais | Informações dispersas. Resumo integrado, ações distintas e listagem acessível | Aplicado | 9 larguras | Detalhes dos dois jogos | Inspecionada |
| `/professor/atividades/[id]/[submissionId]` | Professor | Ver respostas e correção quando aplicável | Difícil comparar resposta e gabarito. Pares lado a lado ou empilhados e campos de correção distintos | Aplicado | 9 larguras | Resposta objetiva | Inspecionada |
| `/professor/banco-de-questoes` | Professor | Filtrar, criar, editar, publicar, ver detalhes e paginar | Ações e editor competiam. Rótulos de filtro, estado ativo, foco e fechamento explícito do editor | Aplicado | 9 larguras | Editor | Inspecionada |
| `/professor/turmas` | Professor | Identificar turmas e abrir uma delas | Blocos de série desproporcionais. Identificação compacta e acesso direto | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/professor/turmas/[id]` | Professor | Pesquisar, filtrar, matricular, editar e gerenciar alunos | Tabela extrapolava a janela. Cabeçalho contido e ações por linha ampliadas | Aplicado | 9 larguras | Turma de ensaio | Inspecionada |
| `/professor/matriz-curricular` | Professor do piloto | Planejar, consultar evidências, avaliações e laboratório | Muitos níveis de seleção. Bimestres com marca inferior, abas e campos consistentes | Aplicado | 9 larguras | Quatro abas | Inspecionada |
| `/professor/fluencia` | Professor do piloto | Examinar estudantes, habilidades, simulação, decisões e exportação | Indicadores isolados. Faixa comparável e controles do recorte junto aos dados | Aplicado | 9 larguras | Abas e simulação aberta | Inspecionada |
| `/coordenacao` | Coordenação | Acompanhar ano, turma, adesão, evolução e prioridades | Repetição de contexto e cartões grandes. Resumo com alertas, indicadores e gráfico com grade | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/coordenacao/alertas` | Coordenação | Filtrar prioridades e consultar ocorrências | Baixa distinção de estados. Cores semânticas, seleção e vazio contextual | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/coordenacao/relatorios` | Coordenação | Escolher relatório, recorte e exportação | Seleção competia com downloads. Ações distintas, opções e tabela alinhada | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/coordenacao/usuarios` | Coordenação | Consultar, filtrar, cadastrar, editar, redefinir e excluir | Rótulos implícitos e tabela densa. Filtros legíveis e foco no cadastro | Aplicado | 9 larguras | Busca vazia e diálogo | Inspecionada |
| `/coordenacao/turmas` | Coordenação | Filtrar, cadastrar, editar e excluir turmas | Campos estreitos e ações pequenas. Filtros empilhados e diálogo responsivo | Aplicado | 9 larguras | Diálogo | Inspecionada |
| `/coordenacao/turmas/[id]` | Coordenação | Ver professores, alunos, vínculos e ações da turma | Resumo e ações disputavam a largura. Quebras e tabela localizada | Aplicado | 9 larguras | Turma de ensaio | Inspecionada |
| `/coordenacao/matriz-curricular` | Coordenação do piloto | Calendário, apoios e laboratório | Níveis de navegação pouco distintos. Abas e bimestres identificáveis | Aplicado | 9 larguras | Três abas | Inspecionada |
| `/coordenacao/fluencia` | Coordenação do piloto | Analisar resultados protegidos por turma e período | Métricas fragmentadas. Resumo e seleção com estado explícito | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/rede-piloto` | Secretaria do piloto | Analisar escolas, níveis, decisões e relatórios | Identidade avulsa. Cabeçalho institucional e faixas de métricas por unidade | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/secretaria` | Público demonstrativo | Filtrar a rede, consultar indicadores, evolução e alertas | Resumo gráfico decorativo antes do recorte. Filtros primeiro, chamada compacta e métricas integradas | Aplicado | 9 larguras | Atalho, filtro e exportação aberta | Inspecionada |
| `/secretaria/escolas` | Público demonstrativo | Buscar, ordenar, filtrar e abrir escolas | Números e estados compactados. Cabeçalhos, contraste e linhas maiores | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/secretaria/escolas/[escola]` | Público demonstrativo | Ver ficha da unidade, evolução, habilidades e alertas | Contexto disperso. Retorno e indicadores com hierarquia comum | Aplicado | 9 larguras | Uma das nove escolas | Inspecionada |
| `/secretaria/aprendizagem` | Público demonstrativo | Comparar acertos, adesão, habilidades e anos | Curvas e legendas pequenas. Cores, seleção e números tabulares | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/secretaria/acessos` | Público demonstrativo | Examinar sessões, adesão, jogos, dispositivos e escolas | Barras e totais pouco destacados. Marcadores, leitura dos valores e seleção | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/secretaria/alertas` | Público demonstrativo | Filtrar alertas, consultar encaminhamentos e marcar revisão local | Prioridades pouco legíveis. Texto, cor de estado e ações agrupadas | Aplicado | 9 larguras | Leitura | Inspecionada |
| `/secretaria/relatorios` | Público demonstrativo | Escolher relatório, conferir prévia e baixar arquivos | Ações com baixo contraste. Seleção, prévia e botões hierarquizados | Aplicado | 9 larguras | Downloads CSV e PDF | Inspecionada |

## 5. Melhorias de experiência

- O aluno encontra a atividade e o progresso logo ao entrar. A vitrine mantém as capas. As instruções de partida se separam do tempo, da pontuação e da ação de início.
- Professor e coordenação têm o recorte próximo dos números. O detalhamento de uma entrega aproxima a resposta do aluno e a resposta esperada. O título do filtro continua visível após a seleção.
- Nas tabelas amplas, a rolagem fica restrita à listagem. O restante da página mantém título, filtros e ações ao alcance do usuário.
- Nos diálogos revisados, o teclado entra no conteúdo aberto. Ao sair, o foco retorna à interface. O editor de questão preserva o fechamento explícito para evitar a perda do rascunho.
- Na Secretaria, o período e as escolas aparecem antes dos resultados. A chamada de prioridades conserva o total de alunos, o total de escolas e o acesso aos alertas.
- No refinamento final, a largura do fundo da ilustração do Contra o Tempo passou a acompanhar a do mascote no celular. A nova medição mostrou 20 px entre a área da imagem e o texto em 360, 390, 430 e 683 px.

## 6. Principais arquivos e responsabilidades

| Arquivos, relativos a `src/` | Finalidade |
| --- | --- |
| `app/layout.tsx`, `app/globals.css`, `app/municipal.css` | Importações, tokens, estrutura, foco, campos, botões, indicadores e adaptação. |
| `components/municipal-brand.tsx`, `components/municipal-frame.tsx` | Marca, contexto e navegação comuns. O recurso preexistente `assets/logo-branca.webp` está sem rastreamento no Git e precisa acompanhar o código ao publicar. |
| `app/auth.css`, `components/access-page.tsx`, páginas de login, alterar senha, renovar e admin | Identificação, troca de senha, estado de sessão e mensagem da administração. |
| `components/modal-layer.tsx`, `components/coordination-ui.tsx` | Diálogos, foco e eventos de fechamento. |
| `components/student-shell.tsx`, `components/teacher-shell.tsx`, `components/coordination-shell.tsx`, layouts em `app/(auth)/` | Navegação e identificação de cada perfil. |
| `app/(auth)/aluno/`, `app/(game)/aluno/jogos/`, `components/*-game.tsx` | Início, atividades, posição, instruções, controles de jogo e acessibilidade. |
| `app/(auth)/professor/`, `components/teacher-*.tsx`, `components/roulette-diagnostic.tsx`, `components/tabuada-flash-report.tsx` | Painéis, relatórios, atividades, aulas, banco, gavetas e detalhes. |
| `app/(auth)/coordenacao/`, `components/class-detail.tsx` | Painel escolar, filtros, cadastros e vínculos. |
| `components/pilot/` | Estilos da matriz, jornada, pagamento, apoios e relatórios, além da apresentação da rede piloto. |
| `app/secretaria/secretary.css`, `app/secretaria/_components/{shell,dashboard,ui}.tsx` | Navegação pública, filtros da rede, indicadores, visualizações e exportação. |

## 7. Preservação funcional

A comparação com a base confirmou que os 35 manipuladores de rota de API, bibliotecas de negócio, proxy de acesso, Prisma, migrações, scripts, dependências e configuração Next permaneceram intactos. Os 43 caminhos de página foram mantidos. Conferi também atributos de formulário, chamadas de dados, destinos e manipuladores dos componentes alterados. A navegação da marca e parte dos eventos de fechamento passaram aos componentes compartilhados.

O painel público da Secretaria continua acessível sem entrar, com os avisos de demonstração e as nove escolas fictícias. O piloto mantém os recortes por perfil. O aviso de área em construção da administração foi mantido. A verificação utilizou contas e dados fictícios em PostgreSQL local isolado. Foram acrescentados exemplos de atividades e de entrega apenas nesse ensaio. O servidor de teste e o banco temporário foram desligados.

**Limite da revisão** — Os testes cobrem leitura e as interações indicadas na tabela. Não houve ciclo completo de publicações, exclusões, troca efetiva de senha, correção manual, todas as permissões e vínculos, partidas completas, pódio com XP, sincronização offline ou restauração de sessão válida. A integridade de todos os valores exportados e a equivalência de todos os estados condicionais ainda exigem validação funcional específica. Nenhum dado de produção foi usado para os testes.

## 8. Verificações técnicas e checklist

| Verificação | Resultado |
| --- | --- |
| Inventário dos arquivos `page.tsx` cruzado com a tabela | 43 rotas distintas, 40 telas inspecionadas e três fluxos transitórios exercitados. |
| `npx --no-install tsc --noEmit` | Passou. |
| `npm run lint` | Passou. |
| `npm run test:pilot` | 3 testes passaram, cobrindo avaliação, piloto e relatório. |
| `npm run build` | Passou com Prisma Client e Next.js usando Webpack, inclusive após o último ajuste do jogo. |
| `git diff --check` e comparação com a base | Sem erros de espaço no diff. Sem alterações nos arquivos de lógica e infraestrutura indicados na seção 7. |
| Chromium com Playwright, ambiente do piloto local | 41 cenários para 40 telas, com duas modalidades nos detalhes de atividade. Medição em 360, 390, 430, 768, 1.024, 1.280, 1.366, 1.440 e 1.920 px. Nenhum cenário final excedeu a largura do documento. |
| Ampliação | Verificação adicional com 683 × 384 px CSS, área equivalente à de 1.366 × 768 com zoom de 200%. Não houve teste de zoom nativo. |
| axe-core | 82 leituras, a 1.366 × 768 e 390 × 844. Nenhuma violação automática nas regras selecionadas das categorias `wcag2a`, `wcag2aa`, `wcag21aa` e `wcag22aa` nos estados capturados. |
| Fluxos adicionais | Formulário de entrada, retorno ao login sem sessão, atalho ao conteúdo, foco nos diálogos, busca vazia, filtros, abas, apoios do aluno, abertura da simulação e arquivos CSV e PDF não vazios na Secretaria. |

O servidor de desenvolvimento reiniciou duas vezes ao se aproximar do limite de memória. Os acessos interrompidos foram repetidos. O Next também apresentou avisos de validação de navegação instantânea, parâmetros dinâmicos e dados sem cache em rotas de aluno, professor e escola. Parte desses diagnósticos já aparecia na base. O build terminou com sucesso. Não foram alteradas estratégias de cache ou renderização para suprimir avisos.

- [x] Inventário, diagnóstico e revisão das telas acessíveis por perfil.
- [x] Identidade, espaçamento, hierarquia, navegação, gráficos, tabelas, formulários, estados e refinamento visual nas amostras.
- [x] Medições responsivas, contraste e interações selecionadas com teclado.
- [x] Revisão de preservação em código e testes indicados acima.
- [ ] Homologação em aparelhos reais, outros navegadores, zoom nativo e leitor de tela. A varredura automatizada não certifica conformidade completa com WCAG AA.
- [ ] Testar os ciclos completos e estados condicionais restantes da seção 7 e investigar os avisos de desenvolvimento.

## 9. Comparação visual

A galeria local `comparacao.html`, entregue separadamente do repositório, contém 150 capturas da primeira área visível. São 34 pares de antes e depois em cada tamanho mais sete cenários finais em cada tamanho. O seletor alterna entre computador e celular e cada imagem pode ser ampliada. A captura original está ausente em admin, troca de senha, dois jogos por atividade, dois detalhes de atividade e uma entrega. A carga de exemplos variou entre as sessões. Os totais do ensaio podem diferir entre capturas.

## 10. Sugestões que exigem mudanças funcionais

- Permitir que o professor guarde filtros por turma entre dispositivos, com preferência persistida por conta.
- Avaliar recuperação de senha por autoatendimento com controles de identidade específicos para estudantes e equipe escolar.
- Oferecer recuperação de rascunhos após interrupções do editor, com regras de expiração e de conflito de versões.

Essas três propostas ficam fora da implementação visual.
