# Área do aluno

O layout exige o papel `STUDENT` e consulta dados da conta autenticada. A [camada do servidor](backend-aluno.md) valida a turma atual antes de oferecer atividades ou montar o ranking.

| Rota | Comportamento |
| --- | --- |
| `/aluno` | Mostra avatar, patente, XP, colocação e atividades. No piloto, dá acesso à trilha da série e às avaliações. |
| `/aluno/vitrine` | Oferece Vida Matemática e Roleta Matemática diretamente. Contra o Tempo e Tabuada Flash são liberados quando há atividade aberta e sem envio para aquele aluno. Havendo mais de uma, o cartão leva à lista de atividades. |
| `/aluno/atividades` | Mostra abertas, agendadas e histórico. No piloto do 2º e do 5º ano, apresenta também a jornada curricular, as avaliações e a orientação devolvida pelo professor. |
| `/aluno/ranking` | Mostra o ranking por XP confirmado na turma atual, com avatar, primeiro nome e inicial dos colegas. |
| `/aluno/perfil` | Edita o avatar SVG. As opções são persistidas como dados da conta. Em caso de falha, o editor avisa que não salvou. |
| `/aluno/jogos/contra-o-tempo/[id]` e `/aluno/jogos/tabuada-flash/[id]` | Partidas abertas pela atividade da turma, em tela de jogo própria. |
| `/aluno/jogos/vida-matematica` e `/aluno/jogos/roleta-matematica` | Aventura por fases e prática com rodadas cronometradas. |

Os banners dos jogos por atividade estão em [src/assets/minigame-banners](../../src/assets/minigame-banners). Os recursos usados nas partidas ficam em [public/games](../../public/games). Consulte [as condições de uso offline](offline-e-sincronizacao.md) e [o guia do piloto](piloto-curricular.md).
