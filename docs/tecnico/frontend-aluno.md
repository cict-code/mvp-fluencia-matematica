# Área do aluno

O layout exige o papel `STUDENT` e consulta dados da conta autenticada. A [camada do servidor](backend-aluno.md) valida a turma atual antes de oferecer atividades ou montar o ranking.

| Rota | Comportamento |
| --- | --- |
| `/aluno` | Mostra avatar, patente, XP, colocação e atividades. Em telas maiores, oferece um cartão de acesso ao Vida Matemática. No piloto, o atalho para avaliações aparece quando há uma tentativa que pode ser iniciada ou retomada. |
| `/aluno/vitrine` | Destaca Vida Matemática e dá acesso direto à Roleta Matemática numa vitrine compacta. Contra o Tempo e Tabuada Flash são liberados quando há atividade aberta e sem envio para aquele aluno. Havendo mais de uma, o cartão leva à lista de atividades. |
| `/aluno/atividades` | Mostra abertas, agendadas e histórico. No piloto do 2º e do 5º ano, apresenta também as avaliações bimestrais e a orientação devolvida pelo professor. |
| `/aluno/ranking` | Mostra o ranking por XP confirmado na turma atual, com avatar, primeiro nome e inicial dos colegas. |
| `/aluno/perfil` | Edita o avatar SVG. As opções são persistidas como dados da conta. Em caso de falha, o editor avisa que não salvou. |
| `/aluno/jogos/contra-o-tempo/[id]` e `/aluno/jogos/tabuada-flash/[id]` | Partidas abertas pela atividade da turma, em tela de jogo própria. |
| `/aluno/jogos/vida-matematica` e `/aluno/jogos/roleta-matematica` | Mapa da aventura, com quatro módulos no piloto, e prática com rodadas cronometradas, respectivamente. |

Na barra inferior do aluno, **Vida Matemática** ocupa o centro com um botão redondo amarelo de play. O perfil continua acessível pelo avatar do cabeçalho. Na barra lateral, o Vida Matemática tem um link próprio e **Perfil** continua no menu. Consulte a [regra planejada para novas fases por habilidade](../produto/vida-matematica.md#liberação-diária-por-habilidade).

Os banners dos jogos por atividade estão em [src/assets/minigame-banners](../../src/assets/minigame-banners). Os recursos usados nas partidas ficam em [public/games](../../public/games). Consulte [as condições de uso offline](offline-e-sincronizacao.md) e [o guia do piloto](piloto-curricular.md).
