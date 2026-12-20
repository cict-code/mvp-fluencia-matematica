# Acessibilidade, acompanhamento e proteção de dados

[Resumo](README.md) · [Avaliação](04-avaliacao.md) · [2AFM](05-2afm.md) · [Arquitetura](07-arquitetura.md)

**Objetivo.** Todos os alunos participam do fluxo regular. O professor precisa saber como oferecer acesso, quais barreiras surgiram e o que foi possível observar. Uma necessidade de apoio não determina a capacidade matemática, a série, a dificuldade ou o nível de fluência.

## Cadastro em três camadas

| Camada | Dados mínimos propostos | Quem usa e para quê |
|---|---|---|
| Preferências universais | Narração, contraste, tamanho de texto, movimento reduzido, volume, repetição e modo de entrada | Qualquer aluno pode escolher sem declarar deficiência. Guardar apenas o necessário para manter a preferência. |
| Plano pedagógico de acesso | Apoios indicados, modalidade de comunicação, recursos de interação, pausas ou tempo ampliado, vigência, responsável pela revisão e data de reavaliação | Equipe escolar designada configura. Professor vinculado consulta o que precisa aplicar e registra se o recurso funcionou. |
| Informação institucional restrita | Se justificada pela rede, indicação declarada de pessoa com deficiência ou outra necessidade específica, categoria autorizada, origem, finalidade, vigência e responsável | Somente perfis com atribuição e necessidade demonstradas. Habilitar após decisão documentada da rede e avaliação de proteção de dados. |

No cadastro da coordenação e na edição autorizada do aluno, oferecer “Acessibilidade e apoios”. Permitir “não informado”, “em revisão” e registro confirmado segundo o vocabulário da rede. **Ausência de informação não significa ausência de deficiência.** “Atípico” é amplo e não deve virar diagnóstico automático ou categoria exclusiva. A mesma criança pode precisar de vários recursos. Não inferir condições por notas, erros, pausas ou forma de interação.

Fluxo proposto para o município:

1. Identificar com a família e a equipe pedagógica quais recursos permitem participar. Admitir configuração imediata dos recursos universais, inclusive sem laudo.
2. Salvar o plano com validade e autor autorizado. Registrar a justificativa institucional em área segregada quando estritamente necessária. Evitar laudos, CID, medicação, descrição clínica e anexos no MVP.
3. Antes da prova, o professor confere acessibilidade com um exercício neutro. A aplicação recebe as configurações necessárias. A criança não vê rótulos clínicos na interface.
4. Registrar no episódio o recurso oferecido e se estava disponível, a modalidade efetiva, eventual barreira e ajuda de conteúdo em campos distintos. Se faltar acesso, suspender a interpretação daquela evidência e providenciar nova oportunidade.
5. Permitir revisão, correção e encerramento com histórico mínimo. Na transferência, revogar acesso da equipe anterior e revisar a necessidade de compartilhamento com a nova escola. Uma mudança de plano não altera retroativamente as condições das provas anteriores.

## O que muda na aplicação e na análise

| Situação | Tratamento no 2AFM |
|---|---|
| Narração neutra, leitor de tela, alto contraste, teclado alternativo, comunicação aumentativa, Libras ou pausa | Apoio de acesso. Preservar a oportunidade se a demanda matemática permanece equivalente. Evitar comparar durações entre modalidades. |
| Material manipulável previsto na própria habilidade | Parte da tarefa. Não descontar pontos por usá-lo. |
| Adulto lê literalmente a pergunta | Registrar mediação de acesso. Se explicar qual operação usar, registrar a pista matemática separadamente. |
| Pista antes da primeira resposta ou exemplo que revela a conta | Separar resolução assistida. Não computar como acerto independente. Avaliar se há evidência observável de estratégia orientada. |
| Leitor anuncia o valor quando a tarefa era identificar visualmente a nota | A demanda mudou. Usar outra tarefa acessível com alvo explícito e equivalência revisada ou apresentar resultado separado. |
| Objetivo individual curricular diferente ou forma sem equivalência estabelecida | Mostrar evolução no objetivo definido, participação e cobertura no relatório geral. Evitar somar resultados de objetivos diferentes em uma mesma taxa. |
| Áudio falhou, figura não carregou ou controle é inacessível | Registrar barreira técnica, preservar a tentativa, corrigir ou repor. Ausência de acesso jamais vira erro matemático. |

**Interface de referência.** Adotar [WCAG 2.2 nível AA](https://www.w3.org/TR/WCAG22/) como alvo de engenharia. Garantir contraste, foco visível e não encoberto, uso por teclado, controles com nomes acessíveis, reflow e ampliação, ausência de dependência exclusiva da cor ou do arrastar, tempo ajustável e aviso acessível de gravação. Preferir alvos de toque de 44 × 44 pixels CSS ou maiores no piloto infantil. Testar em aparelhos reais, com tecnologias assistivas e usuários representativos. Teste automatizado isolado não comprova conformidade.

Para o 2º, narrar perguntas e alternativas sob demanda, com pausa, repetição, texto disponível e som de fundo reduzido durante a fala. A narração deve descrever a informação da figura sem contar os objetos no lugar da criança. Prever material tátil ou mediação equivalente quando a descrição mudaria a operação. Conferir a leitura de “R$ 0,50”, frações, unidades e símbolos. Disponibilizar versão sem conexão das mídias necessárias.

## Relatórios inclusivos

- **Turma regular.** Mostrar todos os matriculados na aplicação. Separar convidados, participantes, ausentes, reposições, resultados pendentes, válidos por PFM e tarefas não comparáveis. Exibir contagens e denominadores por dimensão. O aluno participa da turma ainda que um PFM esteja sem observação. Não mostrar ícones de deficiência na lista comum.
- **Ficha individual restrita.** Mostrar evolução por objetivo comparável, evidência concreta, condições de acesso, estratégias demonstradas, barreiras, intervenção combinada e próxima revisão. “Usou comunicação por cartões e mostrou dois caminhos. Falta observar como escolhe entre eles.” Evitar conclusões causais sobre condições de saúde.
- **Visão específica autorizada.** Permitir à equipe designada acompanhar participação, disponibilidade de recursos, lacunas de evidência e evolução dos PFMs em grupos definidos pela rede. Separar demanda de apoio de condição institucional. Mostrar um grupo de cadastro não informado. Com múltiplos apoios, deduplicar alunos no total e explicar por que subtotais podem se sobrepor.
- **Proteção de pequenos grupos.** Propor mínimo inicial de 10 pessoas por célula divulgada em recortes sensíveis, a validar com o encarregado. Suprimir também totais complementares que revelem a célula, controlar filtros sucessivos, downloads e diferenças entre períodos. Se persistir risco, agregar mais ou não publicar. O limite numérico sozinho não anonimiza.
- **Secretaria.** Manter [a demonstração pública](../../../src/app/sec/layout.tsx) exclusivamente fictícia, inclusive prévias e arquivos. Planejar uma área autenticada independente para dados reais agregados. Não conectar o painel público a consultas de produção.

**Exemplo fictício.** Em 24 matrículas, 21 alunos participaram, 2 faltaram e 1 aguarda reposição técnica. Entre os participantes, 19 têm precisão calculável e 14 têm flexibilidade calculável. O painel informa “14 de 21 participantes com observações suficientes de flexibilidade” e mostra os níveis desses 14. O professor identifica em área autorizada quem precisa de nova oportunidade. Um filtro sensível com quatro pessoas não gera distribuição nem permite deduzi-la por subtração.

## Permissões mínimas propostas

| Ator | Pode | Limite |
|---|---|---|
| Aluno | Ver a própria atividade, preferências, progresso e orientação acessível | Sem acesso à ficha institucional, gabarito reservado ou PFMs de colegas |
| Professor vinculado | Aplicar apoios, registrar observações, revisar resultados da turma sob sua atribuição | Sem consulta clínica geral nem acesso automático a outras turmas da escola |
| Coordenação escolar | Manter vínculos e, com permissão específica, planos de acesso e pendências | O papel de coordenação sozinho não libera categorias restritas |
| Equipe designada de inclusão ou AEE | Quando autorizada, revisar plano e acompanhar o aluno designado | Escopo por escola, aluno, finalidade e vigência |
| Formador ou revisor | Homologar conteúdo e critérios, analisar exemplos desidentificados | Autoria curricular não concede identificação de alunos |
| Secretaria autenticada | Indicadores agregados autorizados | Sem busca nominal ou extração linha a linha por padrão |
| Suporte técnico | Diagnóstico operacional com identificadores de correlação | Exceção temporária justificada, aprovada e auditada, sem acesso ordinário à ficha |

Alguns desses papéis ainda não existem no produto. Implementar permissões explícitas, verificadas no servidor também nas APIs de exportação, links de arquivos e relatórios agendados. O acesso ao cadastro básico pelo professor não concede edição da informação restrita.

## Decisões legais e operacionais antes de dados reais

A rede e seu encarregado devem revisar o desenho com a assessoria jurídica. Referências para a análise incluem a [LGPD, em especial arts. 5º, 6º, 7º, 11, 14, 18, 20, 23, 33, 37, 38 e 46–49](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm), o [Enunciado CD/ANPD nº 1/2023](https://bibliotecadigital.mj.gov.br/handle/1/10215) e as [orientações da ANPD sobre o ECA Digital](https://www.gov.br/anpd/pt-br/assuntos/eca-digital). Este é um plano técnico sujeito a revisão institucional.

1. Mapear finalidades, dados, titulares, fluxos e responsáveis. Definir controlador, operadores e suboperadores conforme contratos e decisões reais. Documentar hipótese legal por finalidade e para dados sensíveis, avaliando o melhor interesse da criança no caso concreto. Não presumir que um aceite genérico autoriza todas as operações.
2. Tratar indicações de saúde, deficiência e dados que permitam inferi-las com proteção reforçada. Avaliar necessidade, proporcionalidade e riscos de discriminação, perfilamento e exposição em dispositivo compartilhado. Preparar relatório de impacto como entrega proposta antes do piloto identificado.
3. Criar avisos claros para crianças e responsáveis, canal de acesso, correção, revisão de decisão automatizada e demais direitos aplicáveis. Estabelecer supervisão humana, proteção por padrão, ausência de publicidade direcionada e de rastreamento comercial. Avaliar com o jurídico as obrigações de proteção infantojuvenil e a dinâmica de ranking antes de uso real.
4. Inventariar Vercel, Neon, mídias, observabilidade, suporte e cópias de segurança. Conferir localidades de armazenamento e acesso, contratos e eventual transferência internacional segundo o [regulamento da ANPD](https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-19-de-23-de-agosto-de-2024). Bloquear envio a serviços de IA e análise externos sem avaliação própria.
5. Definir tabela de retenção aprovada e testada. A fila local é removida após recibo e tem validade limitada. Evidências detalhadas ficam apenas pela janela necessária à revisão. Resultados escolares seguem a política documental da rede. Planos expiram ou são reavaliados. Exportações são temporárias, protegidas e rastreáveis. Incluir cópias de segurança no ciclo de expurgo e reaplicar exclusões após restauração.
6. Antes de abrir a coleta, testar segregação entre escolas, perfis e contas, revogação, descarte e recuperação. Criptografar trânsito e armazenamento, separar acesso às chaves e registrar leitura e mudança de informação restrita sem reproduzir o conteúdo em logs. Preparar resposta a incidente com contenção, preservação mínima de evidência, avaliação de risco e notificações aplicáveis pelo controlador.

**Condição de avanço.** Enquanto finalidade, necessidade, base legal, acesso ou retenção do campo sensível estiverem pendentes, desenvolver com dados fictícios, recursos universais e cenários de teste. Manter o cadastro institucional restrito desativado em produção.
