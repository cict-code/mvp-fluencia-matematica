# Backend da área do aluno

[src/lib/student-data.ts](../../src/lib/student-data.ts) parte da sessão autenticada, valida turma ativa na escola do aluno e consulta as atividades da turma e os envios da própria conta. O estado da atividade considera `status`, `manualOverride`, `opensAt` e `closesAt`. O cálculo do histórico usa as mesmas regras de correção da área do professor.

`User.avatar` guarda opções em JSON. `PUT /api/student/avatar` valida papel, sessão, primeiro acesso, origem e valores permitidos. O SVG é montado na interface.

## Persistência por jogo

| API do aluno | Registros e limites |
| --- | --- |
| `GET/POST /api/student/games/contra-o-tempo/[id]` | Entrega o pacote com ticket e gabarito para feedback offline. A aceitação do resultado usa uma submissão por atividade e aluno. O servidor recalcula relógio e XP com os eventos recebidos e grava submissão, respostas e XP em transação. |
| `GET/POST /api/student/games/tabuada-flash/[id]` | Entrega o conjunto da atividade na ordem determinística do aluno. Valida a submissão, grava acerto e tempo por questão e concede XP por acertos. |
| `GET/POST /api/student/games/vida-matematica` | Consulta e confirma fases da própria conta com escola e turma. Uma conclusão por fase registra respostas, personagem, tempo e XP. No piloto, a API verifica matrícula ativa e registra evidências formativas. |
| `GET/POST /api/student/games/roleta-matematica` | Retoma a própria partida, inicia rodadas e valida respostas em ordem. Grava diagnóstico por rodada. |

`XpEvent.sourceKey` é único. A patente usa o XP confirmado acumulado da conta. O ranking soma os eventos dos alunos ativos na turma atual e ordena por XP, nome e ID. A posição individual e a lista usam a mesma colocação para pontuações iguais. O pódio ainda numera as três primeiras entradas em sequência, inclusive quando há empate. A Roleta não lança XP.

## Verificação

As migrações e os modelos de persistência estão no [modelo de dados](modelo-de-dados.md). As regras de entrada, conclusão e sincronização estão nas páginas de [Contra o Tempo](../produto/contra-o-tempo.md), [Tabuada Flash](../produto/tabuada-flash.md), [Vida Matemática](../produto/vida-matematica.md) e [Roleta Matemática](../produto/roleta-matematica.md). `npm run verify:student-db` usa o banco apontado por `DATABASE_URL` e deve ser executado em ambiente de teste.
