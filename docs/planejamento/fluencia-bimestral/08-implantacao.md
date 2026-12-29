# Roteiro do piloto e critérios para ampliar

> O ensaio local das oito etapas já está disponível. A sequência abaixo orienta a implantação acompanhada e a homologação com a rede. Para executar a versão do repositório, siga [o ensaio técnico](12-diagnostico-e-ensaio.md).

[Resumo](README.md) · [Fontes](01-fontes.md) · [Avaliação](04-avaliacao.md) · [2AFM](05-2afm.md) · [Arquitetura](07-arquitetura.md)

**Primeira entrega recomendada.** Fazer o percurso completo do B1 do 2º e do 5º em escala pequena. O mapa anual orienta os próximos bimestres. A expansão depende da qualidade das tarefas, da segurança e da utilidade para o professor. Os prazos abaixo são relativos, sujeitos ao calendário da rede e à capacidade da equipe.

## Sequência de trabalho

| Etapa | Entrega e liderança sugerida | O que permite avançar |
|---|---|---|
| 0 · Oficina de alinhamento | Secretaria, formadores, professores dos dois anos, inclusão, encarregado e produto registram decisões e responsáveis | Edição de referência, calendário, escopo do B1, usos permitidos, pendências e exemplo corrigido por todos |
| 1 · Catálogo piloto | Formadores e autoria identificam alvos, retomadas, itens, mídia e critérios. Engenharia modela fontes e validações. | Todo item candidato cita fonte, página e objetivo. Conflitos estão bloqueados ou têm parecer. |
| 2 · Protótipo com dados fictícios | Produto, engenharia e inclusão constroem uma missão por série, atividade, sondagem, registro e explicação no painel | Uma criança simulada percorre o fluxo sem depender do ranking. Casos com pistas e sem evidência produzem saídas corretas. |
| 3 · Construção do B1 | Engenharia e formadores entregam calendário, catálogo por turma, avaliação e reposição, revisão, painel e exportação | Duas formas por série, quatro sondagens por forma, correção conferida, testes de acesso e de recuperação aprovados |
| 4 · Ensaio escolar | Docentes, inclusão, tecnologia e encarregado verificam dispositivos, rede, alternativas, privacidade e carga de correção | Aprovação institucional para o uso pretendido e solução para qualquer barreira crítica. Usar apenas cenários fictícios até esta condição. |
| 5 · Um bimestre acompanhado | Escolas piloto aplicam atividades, observações e fechamento. Equipe analisa dados e divergências. | Cobertura, concordância, incidentes, custo, tempo docente e intervenções documentados. Regras ainda experimentais. |
| 6 · Decisão de escala | Secretaria e formadores aprovam, ajustam ou suspendem cada PFM e forma. Equipe prepara B2–B4. | Versão aprovada, formação, cronograma, suporte e capacidade verificada para a próxima onda |

**Ordem de prioridade.** Na primeira semana de preparação, agendar a oficina, escolher as turmas candidatas, obter o calendário e verificar aparelhos. Na segunda, revisar os dois cadernos de referência e simular a correção com exemplos. Só estimar os ciclos de engenharia e produção audiovisual depois de contar os itens, variações e recursos aprovados. A rede pode preparar B2 enquanto B1 é ensaiado, mantendo a publicação condicionada à revisão.

## Lista de trabalho para a primeira implementação

| Prioridade | Entrega verificável | Dependência |
|---|---|---|
| P0.1 | Cadastro de edição, habilidade, origem, objetivo, mês, ano atendido e revisão. Importação em rascunho com relatório de conflitos. | Oficina |
| P0.2 | Calendário, matrícula histórica e permissão da oferta. Professor registra o que foi trabalhado. Teste nega acesso cruzado por URL e API. | P0.1 |
| P0.3 | Componentes universais de áudio, figuras, montagem e confirmação. Plano de apoio e permissões separadas com dados sintéticos. | Critérios de inclusão |
| P0.4 | Serviço comum de evidências e primeira resposta. Adaptar Vida e uma atividade docente de cada ano, com reconexão e recibo. | P0.2–3 |
| P0.5 | Implementar 2AFM puro e explicável. Executar exemplos fictícios e validar limites, condições e versionamento antes de exibir níveis. | Regra de teste aprovada para simulação |
| P0.6 | Forma comum, reposição, blocos, tentativa única, correção e revisão de sondagens, anulando item com histórico. | P0.1–5 |
| P0.7 | Painel de turma, ficha individual, relatório acessível, fila de observações, intervenção e retorno. Exportações com o mesmo escopo. | P0.5–6 |
| P0.8 | Ensaio completo incluindo gestão de acesso, expurgo, restauração, mídia offline, carga simultânea e parecer de privacidade. | Todas as anteriores |
| P1 | Estender os adaptadores a Contra o Tempo, Tabuada Flash e Roleta, validar limites por série, produzir os demais bimestres e ampliar a visão agregada autenticada. | Piloto acompanhado. Até configurar cada jogo, ocultar conteúdo não revisado das turmas piloto. |
| P2 | Estudo de calibração com Python, novos anos, formas adicionais ou integrações municipais | Evidência de necessidade, recursos e nova homologação |

Com os tamanhos propostos, B1 demanda 22 posições por aplicação regular entre as duas séries e outras 22 para reposição. Com quatro sondagens por forma, são 16 posições com roteiro de observação **incluídas** nessas 44. Em quatro bimestres seriam 176 posições antes das adaptações e reservas. Posição é uma vaga na matriz, não uma promessa de 176 itens calibrados. Planejar revisão de imagens, áudio, justificativas e distratores para cada variante.

### Roteiro escolar de um bimestre

- **Antes de abrir.** Conferir lista de alunos, planos de apoio, calendário, mídias, funcionamento sem rede e disponibilidade de dispositivos. Professor experimenta o fluxo na conta de demonstração.
- **Início.** Realizar sondagem de entrada de pré-requisitos e explicar à turma como pedir áudio, usar materiais, confirmar e mostrar outro jeito. Não atribuir nível bimestral nesta etapa.
- **Primeiro mês.** Alternar exploração coletiva, prática guiada e tarefa individual curta. Professor registra uma estratégia de interesse e identifica barreiras. No fim do mês, conferir cobertura e adaptar o planejamento.
- **Segundo mês.** Propor tarefa de transferência, rever objetivos ainda frágeis e conferir o plano de prova. Não treinar itens reservados. Organizar a aplicação em dois momentos e reservar a janela de reposição.
- **Após o fechamento.** Corrigir, revisar e devolver uma recomendação concreta. Na primeira ou segunda semana letiva seguinte, registrar uma nova tentativa de aprendizagem e verificar o efeito da intervenção. No B4, preparar devolutiva de transição para a equipe autorizada do ano seguinte.

## Calibração pedagógica

**Pergunta central.** Quando a plataforma mostra “Consolidado”, um professor que examinou os mesmos trabalhos sem ver o cálculo chega a uma conclusão compatível? O retorno ajuda a escolher uma intervenção melhor?

1. **Construir casos de referência.** Para cada série e dimensão, separar exemplos de cada nível, de fronteira e de ausência de evidência. Incluir solução mental sem pista visível, resposta rápida errada, comparação orientada, uso de tecnologia assistiva e tarefa interrompida. Revisar vocabulário com os formadores.
2. **Ensaiar com diversidade.** Selecionar turmas das duas séries, preferencialmente em escolas com conectividade e dispositivos distintos. Incluir alunos com diferentes recursos de acesso sem formar grupos identificáveis. A seleção é de viabilidade. Definir amostra para inferência com apoio estatístico antes de generalizar à rede.
3. **Dupla leitura independente.** Propor dupla correção de uma amostra aleatória de 20% dos trabalhos por série, ampliada se houver poucos exemplos de um nível. Acrescentar separadamente casos de fronteira. Dois docentes classificam cada sondagem sem conhecer o julgamento do outro. Um terceiro resolve divergências registrando o critério. Se o piloto for pequeno, corrigir todos em dupla.
4. **Evitar validação circular.** Em etapa separada, um formador analisa o conjunto de produções e dá um parecer global por PFM sem receber o resultado do 2AFM, percentuais, XP ou etiquetas prévias. Comparar esse parecer com a síntese do algoritmo. Concordância na digitação da mesma rubrica não comprova validade do algoritmo.
5. **Analisar os erros.** Por série e PFM, apresentar quantidade de trabalhos, cobertura, matriz de confusão 4 × 4, concordância exata, diferenças de dois ou mais níveis e, se houver distribuição suficiente, kappa ponderado com pesos definidos previamente. Examinar incerteza e concentração em um nível. Separar ausência de evidência da matriz. Revisar individualmente discrepâncias graves.
6. **Investigar equidade e carga.** Verificar omissões, falhas de mídia, desempenho por modalidade comparável, discrepâncias entre avaliadores e proporção sem observação. Tratar grupos pequenos em ambiente protegido. Medir minutos de preparação e correção. Em turma de 25 alunos, quatro sondagens geram 100 registros. Mesmo 30 segundos por registro representam 50 minutos. Medir se a escola consegue absorver esse trabalho.
7. **Calibrar sem ajustar ao ruído.** Simular novos cortes, mínimos e números de sondagens, alterando uma condição por vez. Mostrar quem mudaria de faixa e por qual evidência. Reservar outras turmas ou o ciclo seguinte para confirmação, sem reutilizar o mesmo conjunto como prova final.
8. **Decidir e documentar.** Se F ainda gerar discordâncias frequentes, manter descrição qualitativa e novas observações. É possível liberar P e manter E/F em validação, com síntese geral desligada. A aprovação de um parâmetro não aprova automaticamente os demais.

### Critérios de decisão propostos para negociação

| Dimensão | Verificação de saída | Se falhar |
|---|---|---|
| Fidelidade | 100% dos itens de prova com rastreabilidade e dupla revisão, nenhum gabarito ambíguo conhecido | Substituir ou anular o item e revalidar a forma |
| Cobertura | Propor pelo menos 85% dos participantes com evidência suficiente em cada PFM, por série. Informar também participação entre convocados. | Identificar se faltaram oportunidades, acesso ou tempo docente. Não reduzir o mínimo apenas para melhorar o indicador. |
| Concordância | Hipótese de trabalho de pelo menos 80% de acordo exato e no máximo 5% de divergência de dois ou mais níveis, por série e PFM, tanto na dupla leitura quanto frente ao parecer independente | Rever rubrica e aplicação. Com amostra pequena ou muito concentrada, ampliar o estudo mesmo se a meta pontual for atingida. |
| Utilidade | Professor consegue localizar a evidência, explicar a etiqueta, registrar intervenção e verificar depois o resultado. Medir carga e aprovar limite com a escola. | Simplificar ficha e observar nova aplicação |
| Proteção e acessibilidade | Nenhum caso crítico aberto de exposição, barreira sem alternativa, perda de resposta confirmada ou classificação automática por deficiência | Suspender o fluxo afetado e oferecer alternativa segura |
| Operação | Zero entrega ou XP duplicado nos testes de reenvio. Como alvo inicial, confirmação online p95 até 2 s e relatório de turma p95 até 3 s com carga pactuada. Medir rede escolar e servidor separadamente. | Testar consultas, conexão, lotes e recuperação antes da expansão |

Os números de aceite acima são metas sugeridas de engenharia e pesquisa. Não pertencem à BNCC, ao protocolo ou aos instrumentos externos. Definir os critérios antes de observar os resultados e documentar tamanho de amostra, denominadores e incerteza.

## Testes que antecedem o uso real

| Cenário | Resultado exigido |
|---|---|
| Aluno do 2º tenta abrir fase, pacote ou item restrito do 5º | Vitrine e servidor recusam. Atividade de retomada aprovada para o 5º com código EF04 continua válida. |
| Professor muda de turma ou perde o vínculo | Consultas, detalhes e exportações deixam de funcionar para o contexto antigo conforme a política de acesso |
| Contraste, teclado, leitor de tela, áudio repetido e redução de movimentos | Tarefa utilizável sem pistas extras nem penalidade na análise |
| Imagem de moeda não carrega na prova | Usar alternativa aprovada ou registrar barreira e permitir reposição, sem lançar erro |
| Queda de rede após resposta, atualização do aplicativo, dois aparelhos e sessão expirada | Retomada ou conflito explícito, preservação dos dados, recibo único, sem vazamento entre contas |
| Correção pendente, revisão, troca de política e anulação | Resultado afetado suspenso ou revisado, versão anterior consultável, sem novo XP |
| Exportação nominal, turma pequena e painel público | Autorizações aplicadas também ao arquivo, supressão efetiva, demonstração pública exclusivamente fictícia |
| Várias turmas abrem e encerram juntas | Medir latência, conexões, custos e idade da fila. Recuperar processamento interrompido sem duplicação. |

## Migração e reversão

1. Inventariar escolas, turmas, jogos e dados de demonstração no ambiente autorizado. Separar demonstração, homologação e operação real. Não apagar cadastros ou reclassificar partidas antigas. Dados sem fonte permanecem como legado identificado.
2. Criar migrações aditivas, revisar SQL, testar cópia e restauração em ambiente isolado, validar chaves e compatibilidade do aplicativo antigo. Migrar apenas relações históricas comprováveis. Não reconstruir a turma anterior usando a matrícula atual.
3. Habilitar por escola, ano e módulo. Em modo de observação calcular sem exibir classificação às famílias. Comparar volumes e decisões com a equipe docente. Registrar separadamente aplicação de migração, publicação do aplicativo e testes autenticados.
4. Em incidente, desligar a funcionalidade ou versão afetada, preservar recibos, suspender resultados comprometidos e restaurar a última versão aprovada. Reconciliar fila, correções e relatórios antes de reabrir. Comunicar a retificação pelo fluxo institucional.

## Ata de decisões para a próxima reunião

| Decisão | Proposta a levar | Quem valida |
|---|---|---|
| Currículo | Confirmar vigência dos programas, relação entre etapas e bimestres, divergências da [lista de fontes](01-fontes.md) e objetivos essenciais de B1 | Secretaria e formadores |
| Formas e calendário | Confirmar 10 e 12 itens, quatro sondagens, dois momentos, reposição, adaptação e fechamento tardio | Formadores, direção e professores |
| PFM | Testar a interpretação de 25, 50, 75 e >90, mínimos, exemplos, revisão e possibilidade de desativar a síntese | Especialistas de Matemática |
| Inclusão | Definir equivalência de modalidades, quem mantém apoios, categorias institucionais realmente necessárias e visualização restrita | Equipe de inclusão, encarregado e gestão |
| Proteção | Aprovar finalidades, base legal, contratos, prazos de retenção, acesso, incidentes e direitos | Controlador, encarregado e jurídico |
| Operação | Selecionar turmas e aparelhos, estimar simultaneidade, testar rede, suporte e tempo disponível de correção | Direção, professores e tecnologia |

Para cada linha registrar decisão, responsável, data, versão afetada, evidência, início de vigência e próxima revisão. Uma decisão pendente deve continuar identificada como tal no catálogo e nas comunicações do piloto.
