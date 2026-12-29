# Diagnóstico, feedback e gamificação

## Dados usados para diagnóstico

| Experiência | Informação registrada |
| --- | --- |
| Contra o Tempo | Submissão, resposta por questão alcançada, gabarito da atividade e resultado do jogo. A duração por questão fica indisponível. |
| Tabuada Flash | Resposta, acerto, tempo por questão, modo, formato e tentativas, com recortes por operação, tabuada e nível. |
| Vida Matemática | Respostas em sequência, tentativas, tempos informados pelo navegador e conclusão por fase. No piloto, a primeira resposta e as tentativas também alimentam a prática formativa. |
| Roleta Matemática | Operação, operandos, rodada, resultado, resposta e tempo. Partidas completas entram no diagnóstico próprio. |
| Avaliação bimestral | Primeira resposta confirmada, pista anterior, recursos de acesso, sondagens, revisão e versões do perfil 2AFM. |

O [dashboard do professor](../tecnico/dashboard-professor.md) analisa atividades aceitas de Contra o Tempo e Tabuada Flash com recortes por turma, aluno, habilidade e período. Pendente de correção fica fora da taxa de acerto. A Roleta tem [diagnóstico próprio](roleta-matematica.md#diagnóstico-do-professor), e o [piloto curricular](../tecnico/piloto-curricular.md) separa prática, prova e revisão docente. Os [relatórios da coordenação](../tecnico/frontend-coordenacao.md) usam a escola autorizada.

## Correção e feedback

Os jogos apresentam feedback conforme sua mecânica. O servidor confirma o resultado que será persistido. Para questões subjetivas existentes no histórico de atividades, a correção compara a resposta normalizada com a esperada. Uma correspondência vale acerto. Uma resposta preenchida e divergente aguarda revisão. A decisão manual prevalece. Questões pendentes ou sem resposta ficam fora do denominador da taxa de acerto do dashboard.

## XP, patentes e ranking

- [Contra o Tempo](contra-o-tempo.md) concede XP por dificuldade e pode acrescentar bônus de conclusão com tempo restante.
- [Tabuada Flash](tabuada-flash.md) concede XP por acerto e nível.
- [Vida Matemática](vida-matematica.md) concede o XP fixado da fase na primeira conclusão confirmada.
- A Roleta registra diagnóstico sem XP. A avaliação bimestral e as revisões do 2AFM também ficam fora da pontuação.

O ranking usa os eventos de XP confirmados e vinculados à turma atual, sem filtro por período. A posição individual e a lista compartilham a colocação dos empatados. O pódio enumera as três primeiras entradas da ordenação, inclusive em empate. A patente usa o XP total confirmado da conta. Reenvios de uma mesma conclusão ou submissão preservam a unicidade da origem do XP.

XP indica engajamento. A avaliação da aprendizagem considera o tipo de tarefa, a amostra, a correção, o apoio recebido e a interpretação pedagógica. Tempos medidos no navegador são aproximações.
