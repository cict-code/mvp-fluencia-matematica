# Visão e escopo da Fluência Matemática

A plataforma apoia prática matemática em escolas municipais. O professor publica uma atividade para uma turma, acompanha as respostas e investiga dificuldades. O aluno encontra atividades atribuídas e jogos de acesso direto, acompanha o próprio progresso e participa do ranking de XP da turma.

O cadastro de turmas e o banco de questões da aplicação cobrem do 1º ao 5º ano. O [piloto curricular](../tecnico/piloto-curricular.md) integra trilhas, avaliações e o Algoritmo de Análise de Fluência Matemática (2AFM) para 2º e 5º ano nos quatro bimestres.

## Jornada da aplicação

1. A coordenação cadastra contas e turmas, vincula professores e alunos e acompanha participação, aprendizagem, uso docente e alertas da própria escola.
2. O professor atribui Contra o Tempo ou Tabuada Flash a uma turma sob sua responsabilidade. No Contra o Tempo, escolhe questões do banco global ou cria questões na atividade. Na Tabuada Flash, configura o gerador.
3. O aluno consulta atividades e vitrine. Vida Matemática e Roleta Matemática são acessadas diretamente. O suporte offline depende [da experiência e da preparação no aparelho](../tecnico/offline-e-sincronizacao.md).
4. O servidor valida a entrega. O professor consulta respostas, corrige subjetivas quando houver e exporta diagnósticos. As regras de cada jogo determinam o XP e os indicadores produzidos.
5. A Secretaria pode conhecer a interface municipal e o [fluxo de autoria das avaliações de rede](avaliacoes-da-secretaria.md) em `/secretaria`, com dados fictícios. O `/rede-piloto` exige conta do piloto e concessões, com indicadores agregados por escola.

## Validação para uso escolar

- Conferir acesso por papel, isolamento entre escolas e turmas e troca de senha no primeiro acesso.
- Conferir que as métricas apresentam a base de cálculo e distinguem resposta pendente, omissão e amostra insuficiente.
- Ensaiar preparação e recuperação de partidas offline nos aparelhos usados pelos alunos, confirmando a entrega e o XP uma única vez.
- Usar dados fictícios na demonstração. Homologar itens, rubricas, acessibilidade, regras de acesso e retenção antes do uso do piloto com alunos identificados.

O [registro de decisões](../planejamento/decisoes-e-perguntas.md) preserva o escopo da demonstração original e as questões para evolução.
