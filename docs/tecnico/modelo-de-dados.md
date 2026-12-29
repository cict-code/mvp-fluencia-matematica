# Modelo de dados

O [schema Prisma](../../prisma/schema.prisma) define os modelos, relacionamentos, índices e restrições do PostgreSQL. As [migrações versionadas](../../prisma/migrations) acompanham autenticação, atividades, jogos e piloto. A autorização de leitura e escrita também é aplicada nos serviços.

## Cadastro e sessão

| Modelos | Regra |
| --- | --- |
| `School`, `User` | Escola tem código INEP textual único. Usuário guarda papel, situação, identidade, escola conforme o papel, hash da senha e exigência de troca. Aluno usa código de acesso e pode ter avatar em JSON. |
| `SchoolClass`, `ClassTeacher` | Turma tem escola, ano letivo, série, turno e situação. O vínculo docente é muitos para muitos. `User.classId` representa a turma atual do aluno. |
| `AuthSession`, `LoginAttempt`, `AuditEvent` | Sessões revogáveis, limite de tentativas por identificador e auditoria das ações instrumentadas. |

## Atividades, jogos e diagnóstico

| Modelos | Regra |
| --- | --- |
| `GlobalQuestion` | Banco global com autoria e escola, publicação, tipo, série, assunto, dificuldade e gabarito. Publicadas ficam visíveis para professores de qualquer escola. |
| `Activity`, `ActivityQuestion` | Uma turma e um professor por atividade. A cópia de cada questão congela conteúdo e gabarito. A configuração e os dados da questão da Tabuada Flash ficam em JSON. |
| `ActivitySubmission`, `ActivityAnswer` | Uma submissão por atividade e aluno, uma resposta por pergunta e submissão. O Contra o Tempo guarda `clientAttemptId` e o resultado. A Tabuada Flash guarda acerto e duração por item, modo, formato e tentativas. `ActivityAnswer` também suporta correção manual com revisão, observação e data. |
| `XpEvent` | Lançamento por aluno e turma, com origem única, valor, motivo e vínculo opcional com atividade. |
| `VidaStageCompletion` | Uma conclusão por aluno e fase, personagem, respostas, acertos e tempo. A confirmação registra o XP em transação com a conclusão. |
| `RouletteMatch`, `RouletteRound` | Partida com turma opcional capturada no início. Cada rodada guarda posição, operação, operandos, horário, resposta, tempo e resultado. |
| `TeacherDashboardPreference`, `TeacherDashboardGoal` | Turma selecionada pelo professor e metas de acerto e participação por professor e turma. |

## Piloto curricular

| Modelos | Regra |
| --- | --- |
| `CurriculumSource`, `CurriculumPlacement`, `CurriculumDescriptor` | Fontes, páginas, ocorrências por série, bimestre e mês, e descritores de referência. |
| `PilotPeriod`, `CurriculumCoverage` | Período letivo e marcação de cobertura por turma e ocorrência curricular. |
| `PilotEvidence`, `PilotSimulation`, `PilotAccess` | Registros de prática, exercícios de calibração e apoios pedagógicos com validade. Evidência de prática tem uma oportunidade única por aluno. |
| `PilotExam`, `PilotAttempt` | Formas congeladas na aplicação, tentativas com versão de atualização, respostas, sondagens, situação e devolutiva. A reposição preserva a tentativa anterior. |
| `PilotGrant`, `PilotReviewLog`, `PilotFollowUp`, `PilotDecision` | Concessões da Secretaria por escola, histórico de análises, ações de acompanhamento e registro de decisões. |

A série e o ano vinculados a aplicações e evidências preservam o contexto do registro. O cadastro escolar continua usando a turma atual em `User.classId`. Consulte [o piloto curricular](piloto-curricular.md) para as regras por papel e [o backend do aluno](backend-aluno.md) para persistência dos jogos.
