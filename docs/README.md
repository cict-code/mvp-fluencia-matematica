# Documentação da Fluência Matemática

## Backlog de desenvolvimento

- [Guia da entrega de 11/01/2027](planejamento/entrega-11-01.md) para desenvolver e testar as tarefas da Secretaria e do Vida Matemática.

## Operação e arquitetura

- [Executar a aplicação](../README.md) e [provisionar escola e contas](tecnico/autenticacao-e-provisionamento.md).
- [Arquitetura e segurança](tecnico/arquitetura-e-seguranca.md), [modelo de dados](tecnico/modelo-de-dados.md) e [suporte offline por experiência](tecnico/offline-e-sincronizacao.md).
- [Identidade visual municipal](tecnico/redesign-identidade-visual-municipal.md) e cobertura da revisão de interface.
- [Padrão de ajuda contextual](tecnico/redesign-identidade-visual-municipal.md#ajuda-contextual) para explicar ações, filtros e funcionalidades na própria interface.

## Áreas da aplicação

| Área | Referência |
| --- | --- |
| Aluno | [Páginas e vitrine](tecnico/frontend-aluno.md), [persistência, XP e acesso](tecnico/backend-aluno.md) |
| Professor | [Páginas](tecnico/frontend-professor.md), [APIs e correção](tecnico/backend-professor.md), [métricas e exportações](tecnico/dashboard-professor.md) |
| Coordenação | [Cadastros, indicadores, alertas e exportações da escola](tecnico/frontend-coordenacao.md) |
| Secretaria | [Avaliações, histórico e relatórios da rede](produto/avaliacoes-da-secretaria.md) e [painel autenticado do piloto](tecnico/piloto-curricular.md#painéis-da-secretaria) |

## Jogos e regras

- [Contra o Tempo](produto/contra-o-tempo.md) e [Tabuada Flash](produto/tabuada-flash.md) são publicados pelo professor para uma turma por atividade.
- [Vida Matemática](produto/vida-matematica.md) e [Roleta Matemática](produto/roleta-matematica.md) têm acesso direto pela vitrine. O guia do Vida Matemática reúne [regras de negócio e autoria](produto/vida-matematica.md#regras-de-negócio-para-novas-fases), [personagens](produto/aventura-cotidiano/personagens.md), [sprites](produto/aventura-cotidiano/sprites.md) e documentação das fases.
- [Visão do produto](produto/visao-e-escopo.md), [permissões e regras](produto/regras-de-negocio.md) e [diagnóstico e XP](produto/diagnostico-e-gamificacao.md).

## Piloto curricular local

O código implementa a jornada do 2º e do 5º ano nos quatro bimestres. O ensaio combina matriz curricular, planejamento, atividades e trilhas, avaliação com reposição, devolutiva, diagnóstico experimental pelo 2AFM e relatórios por perfil.

- [Guia técnico do piloto](tecnico/piloto-curricular.md) descreve as condições de execução, as APIs e a evidência usada nos indicadores.
- [Roteiro de ensaio das oito etapas](planejamento/fluencia-bimestral/12-diagnostico-e-ensaio.md) acompanha a demonstração com dados fictícios.
- [Planejamento curricular](planejamento/fluencia-bimestral/README.md) e [registro de decisões](planejamento/decisoes-e-perguntas.md) contextualizam as escolhas pedagógicas e as aprovações pendentes.

Os guias técnicos descrevem o comportamento do repositório. A homologação pedagógica, a execução das migrações e a publicação dependem do ambiente e da validação correspondente.
