# Roleta Matemática

O aluno acessa `/aluno/jogos/roleta-matematica` pela vitrine, sem publicação de atividade. Cada partida tem dez contas nas quatro operações. O servidor gera pelo menos duas rodadas de cada operação, com subtrações sem resultado negativo e divisões exatas.

A cada rodada, o aluno gira as roletas, vê a expressão e tem dez segundos no relógio da interface para responder. O servidor controla a janela da rodada com uma margem de entrega. Quando há erro, o jogo destaca o resultado correto antes de avançar. A partida depende de conexão e o navegador guarda seu identificador para recuperar o estado. O jogo registra diagnóstico e fica fora do XP.

## Diagnóstico do professor

Em `/professor/roleta-matematica`, o professor escolhe uma turma atribuída, período de 7, 30 ou 90 dias e, opcionalmente, um aluno da turma. O relatório usa partidas completas da turma de origem cujo aluno ainda está vinculado à turma. No agregado, usa alunos ativos.

O relatório mostra acertos, erros e rodadas sem resposta por operação, tabuada de multiplicação e divisor. Acerto e tempo médio usam apenas rodadas respondidas. Uma multiplicação entra no recorte de cada fator distinto, então os totais por tabuada podem se sobrepor. A exportação CSV usa o mesmo recorte.

## Implementação

- [API do aluno](../../src/app/api/student/games/roleta-matematica/route.ts) em `GET/POST /api/student/games/roleta-matematica`. O servidor limita o acesso à própria partida e grava as rodadas em ordem, com correção única por posição.
- [API do professor](../../src/app/api/teacher/roleta-matematica/route.ts) em `GET /api/teacher/roleta-matematica`, com `format=csv` para exportação.
- [Regras e pontuação](../../src/lib/math-roulette.ts), [agregação](../../src/lib/math-roulette-report.ts) e [testes](../../src/lib/math-roulette.test.ts). Os registros estão em `RouletteMatch` e `RouletteRound`, adicionados pela migração `20261210010000_math_roulette`.
