# Backend da área do professor

## Escopo e modelo

A área do professor usa Prisma e PostgreSQL para atividades, banco de questões e gestão de turmas atribuídas. O login JWT e o logout existentes continuam protegendo a área. As rotas de API verificam novamente a sessão, o papel `TEACHER`, a escola e o vínculo do professor com a turma; o `proxy.ts` sozinho não é usado como autorização de dados.

O modelo registra questões globais, atividades, cópias das questões usadas, envios de alunos e respostas. A questão usada numa atividade é uma cópia independente do banco global. O banco retorna questões publicadas de qualquer escola e os rascunhos do autor; apenas o autor pode editar, publicar, voltar a rascunho ou excluir sua questão. A autoria e a escola são gravadas no servidor, nunca aceitas do navegador. Ao criar uma atividade, o servidor verifica se cada questão de origem está publicada ou pertence ao professor autenticado. O assunto continua sendo armazenado como texto, incluindo os temas sugeridos por série, os personalizados e os valores cadastrados antes do seletor.

Turmas e alunos vêm das tabelas reais `SchoolClass`, `ClassTeacher` e `User`. O professor só vê e gerencia alunos de turmas às quais está vinculado. Ao criar um aluno, o servidor gera código `ITA<ano>.<quatro dígitos>`, senha inicial `12345678` com bcrypt e exige troca no primeiro acesso. A exclusão é lógica; se houver respostas, o aluno só pode ser inativado para preservar o histórico.

## APIs

| Método e rota | Uso |
| --- | --- |
| `GET /api/teacher` | Carrega turmas atribuídas, alunos, atividades e envios do professor, questões globais publicadas e rascunhos próprios. |
| `POST /api/teacher/activities` | Cria e publica atividade com questões copiadas. Se a abertura for futura, o estado calculado será agendado e a atividade já aparecerá para os alunos da turma. |
| `POST /api/teacher/activities/tabuada-flash` | Gera e publica questões fixas do Tabuada Flash, validando configuração e turma atribuída. |
| `PATCH /api/teacher/activities/[id]` | Abre ou fecha atividade própria. |
| `DELETE /api/teacher/activities/[id]` | Exclui atividade sem respostas ou arquiva e fecha quando há respostas. |
| `PATCH /api/teacher/activities/[id]/submissions/[submissionId]` | Corrige resposta subjetiva de uma atividade própria. |
| `POST /api/teacher/questions` | Cria questão global própria em rascunho ou publicada. |
| `PUT /api/teacher/questions/[id]` | Edita questão própria ou muda publicação. |
| `DELETE /api/teacher/questions/[id]` | Exclui logicamente questão própria. |
| `POST /api/teacher/classes/[id]/students` | Cadastra aluno na turma atribuída. |
| `PUT /api/teacher/classes/[id]/students/[studentId]` | Edita nome e situação do aluno. |
| `DELETE /api/teacher/classes/[id]/students/[studentId]` | Exclui logicamente aluno sem respostas. |
| `POST /api/teacher/classes/[id]/students/[studentId]/reset-password` | Redefine a senha de aluno ativo da turma para `12345678`, exige troca no próximo acesso e revoga sessões. |
| `GET/PATCH /api/teacher/dashboard` | Consulta diagnóstico da turma e salva preferências e metas. |
| `GET /api/teacher/dashboard/export` | Exporta PDF ou CSV de atividades. |
| `GET /api/teacher/roleta-matematica` | Consulta ou exporta partidas completas da Roleta. |

As APIs usam `Cache-Control: no-store`, rejeitam mutações de outra origem, validam UUIDs e campos e retornam erros JSON sem dados sensíveis. A validação de origem compara `Origin` com o cabeçalho `Host` recebido, pois o Next pode normalizar o host de `Request.url` em localhost. Filtros e paginação continuam no navegador nesta versão, após a carga autorizada; a paginação no banco será necessária antes de um catálogo de grande volume.

## Correção e limites

A comparação automática de subjetivas normaliza acentos, caixa, pontuação e espaços. Correspondência exata com a resposta esperada é correta; outra resposta preenchida aguarda correção manual. A decisão manual tem prioridade. O endpoint de correção grava a decisão, observação, professor revisor e horário. Objetivas e verdadeiro/falso usam o gabarito congelado na atividade.

Contra o Tempo e Tabuada Flash gravam submissões e respostas pelo [backend do aluno](backend-aluno.md). A criação atual do Contra o Tempo aceita objetivas e verdadeiro/falso. Subjetivas continuam disponíveis no banco global e nos fluxos de correção de atividades que contêm esse tipo. Quando o professor perde o vínculo com a turma, suas atividades continuam no histórico, com visibilidade limitada aos alunos com envio. A gestão da turma exige vínculo.

## Verificação

As migrações ficam em [prisma/migrations](../../prisma/migrations). `npm run verify:teacher-db` verifica relações e regras de correção em uma transação revertida. Execute em banco de teste configurado por `DATABASE_URL`. O [dashboard](dashboard-professor.md), a [Roleta Matemática](../produto/roleta-matematica.md) e [o piloto](piloto-curricular.md) têm contratos e recortes próprios.
