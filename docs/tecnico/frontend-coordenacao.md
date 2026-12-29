# Área da coordenação

O papel `COORDINATOR` administra a escola da conta. A aplicação consulta usuários, turmas, vínculos, atividades e entregas no banco. O layout usa a [identidade visual municipal](redesign-identidade-visual-municipal.md) e a sessão compartilhada com as demais áreas autenticadas.

| Rota | Uso |
| --- | --- |
| `/coordenacao` | Visão geral com alunos e docentes com login, participação, acertos, evolução do período e alertas. |
| `/coordenacao/relatorios` | Relatórios de participação por turma, aprendizagem, uso docente e alertas, com exportação CSV/PDF. |
| `/coordenacao/alertas` | Sinais de ausência de login ou atividade docente e de turmas sem professor ativo. |
| `/coordenacao/usuarios` | Busca, filtros, paginação e manutenção de professores, coordenadores e alunos. |
| `/coordenacao/turmas` e `/coordenacao/turmas/[id]` | Busca e manutenção das turmas, equipe docente e alunos matriculados. |
| `/coordenacao/matriz-curricular` e `/coordenacao/fluencia` | Planejamento e indicadores protegidos do [piloto curricular local](piloto-curricular.md). |

## Indicadores e relatórios

`GET /api/coordination/analytics` aplica ano letivo, turma opcional e janela de 14, 30, 60 ou 90 dias, limitada ao ano selecionado. Em anos anteriores, a janela termina no fim do ano selecionado. O padrão de período é 30 dias. As consultas são restritas à escola autenticada e incluem sessões de login, atividades, entregas e correções. Participação usa os alunos ativos do cadastro atual. Acertos consideram apenas respostas corrigidas.

`GET /api/coordination/analytics/export` aplica o mesmo recorte e aceita `kind=turmas|aprendizagem|docentes|alertas` e `format=csv|pdf`. Os detalhes ficam em [coordination-analytics-server.ts](../../src/lib/coordination-analytics-server.ts) e [coordination-report-export.ts](../../src/lib/coordination-report-export.ts).

## Cadastros

`GET /api/coordination` carrega escola, usuários e turmas. `/api/coordination/users` e `/api/coordination/classes` fazem as mutações, com verificação de sessão e escola no [servidor](../../src/lib/coordination-server.ts). A lista faz busca, filtros e paginação no navegador sobre os dados autorizados. Após falha de atualização, a interface informa o erro e recarrega os registros.

Ao remover uma turma, os alunos ficam sem vínculo atual. Ao remover um professor, seus vínculos são retirados. A remoção é lógica. Inativação e remoção revogam sessões. O servidor protege o último coordenador ativo da escola. A redefinição de senha revoga a sessão, reativa a troca obrigatória e registra `USER_PASSWORD_RESET` na auditoria.
