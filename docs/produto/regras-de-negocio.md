# Papéis e regras de negócio

A escola tem UUID e código INEP textual único. Coordenação, professores, alunos e turmas são vinculados à escola. Uma turma pode ter vários professores e o professor pode atuar em várias turmas. Cada aluno tem um vínculo de turma atual.

| Papel | Operações autorizadas |
| --- | --- |
| Aluno | Ver o próprio perfil, atividades, vitrine e progresso. Jogar atividades abertas da turma e jogos de acesso direto. Ver o ranking da própria turma. |
| Professor | Gerenciar alunos de turmas atribuídas, redefinir senha de aluno ativo, manter as próprias questões, copiar questões publicadas, publicar atividades para turmas atribuídas e corrigir as próprias entregas. Consultar e exportar diagnósticos das turmas atribuídas. |
| Coordenação | Gerenciar usuários da própria escola, turmas, professores e matrículas. Redefinir senhas autorizadas e acompanhar indicadores, relatórios e alertas da escola. A remoção ou inativação do último coordenador ativo é bloqueada. |
| Secretaria no piloto | Consultar agregados das escolas concedidas e registrar decisões da rede. |
| Admin | Acessar a página de chegada. O provisionamento inicial usa a CLI. |

O servidor aplica os vínculos ao consultar ou alterar recursos. No piloto, professor e coordenação também acessam planejamento e diagnóstico conforme o [escopo de cada papel](../tecnico/piloto-curricular.md).

## Identidade e primeiro acesso

Adultos entram com email, alunos com código e senha. O formato do aluno é `ITA<ano>.<quatro dígitos>`, com sufixo de `0001` a `9999` e unicidade global. A coordenação pode aceitar ou editar a sugestão da interface dentro do formato válido. O professor gera código no servidor ao cadastrar.

A senha inicial padrão das contas escolares é `12345678`. Primeiro acesso e redefinição exigem troca de senha e novo login. Contas inativas são impedidas de entrar. As regras de sessão e os comandos estão em [autenticação e provisionamento](../tecnico/autenticacao-e-provisionamento.md).

## Questões e atividades

- O banco global aceita objetivas, verdadeiro/falso e subjetivas. O autor controla publicação, edição e exclusão. Professores de outras escolas veem apenas as publicadas. A atividade grava uma cópia independente de suas questões.
- O formulário de Contra o Tempo publica questões objetivas ou de verdadeiro/falso. A Tabuada Flash gera um conjunto fixo para a turma. Cada atividade pertence a uma turma por vez.
- O estado para o aluno considera data de abertura, fechamento e ajuste manual. Novos inícios exigem atividade aberta e sem entrega do aluno. Cada atividade aceita uma submissão por aluno. No Contra o Tempo, um ticket válido permite sincronizar depois do fechamento, dentro do prazo.
- Excluir uma atividade sem submissões remove a atividade e as perguntas. Se houver submissões, a ação arquiva e fecha, preservando os resultados. A exclusão de cadastros é lógica, com as restrições do papel e do histórico.
- A correção manual de subjetivas tem prioridade, com decisão, observação, autor e horário. As respostas inesperadas que aguardam revisão ficam pendentes. A [documentação de diagnóstico](diagnostico-e-gamificacao.md) descreve as bases dos indicadores.

A [matriz offline](../tecnico/offline-e-sincronizacao.md) descreve o que pode ser retomado em cada jogo e quando o servidor confirma a entrega.

## Vida Matemática

O jogo oferece prática narrativa ligada às habilidades trabalhadas em sala. Consulte as [regras de oferta, autoria de fases, ambientação e arte do Vida Matemática](vida-matematica.md).
