# Arquitetura e instrumentação do 2AFM

> Esta página registra a proposta de evolução e seus contratos ilustrativos. Para os modelos, endpoints, modos offline e limites efetivamente implementados, consulte [o guia técnico do piloto](../../tecnico/piloto-curricular.md).

[Resumo](README.md) · [Regras](05-2afm.md) · [Proteção de dados](06-inclusao-e-dados.md) · [Implantação](08-implantacao.md)

**Decisão técnica proposta.** Evoluir o projeto em módulos no mesmo repositório. Next.js e TypeScript recebem e validam as respostas. PostgreSQL mantém o histórico e os vínculos. Uma função determinística aplica a regra versionada e explica cada saída. Reservar Python para estudos de calibração em lote quando houver observações suficientes. Nenhuma dependência ou migração é necessária para ler este plano.

## Ponto de partida verificado no código local

Leitura estática da revisão `42a88ed`. O estado do banco, das migrações aplicadas e do ambiente publicado não foi consultado.

| Área | Situação encontrada | Mudança necessária |
|---|---|---|
| [Dependências](../../../package.json) e [Vercel](../../../vercel.json) | Next.js 16.4.6, React, TypeScript, Node 22.x, Prisma 7 com adaptador Neon, PostgreSQL, pdf-lib. Configuração de framework Next.js. | Manter a aplicação e o banco atuais. Isolar homologação, desenvolvimento e produção. |
| [Esquema Prisma](../../../prisma/schema.prisma) | Escola, turma com ano escolar e letivo, professor por turma e vínculo atual do aluno. Questões com assunto, série e dificuldade. Atividade por turma, perguntas copiadas, submissão única e respostas com tempo, tentativas, modo e correção. | Adicionar matrícula histórica, calendário, versões e vínculos curriculares. Uma tag de assunto é insuficiente para comprovar alinhamento. |
| [Banco inicial do 5º](../../../scripts/seed-grade5-global-questions.ts) | O script descreve 20 questões de demonstração. Há, por exemplo, equivalência de frações, descontos e média aritmética. | Revisar individualmente. Equivalência e desconto têm encaixe candidato no B3. A média aritmética requer justificativa curricular adicional. Não reaproveitar automaticamente como prova. |
| [Vida](../../../src/app/api/student/games/vida-matematica/route.ts) e [catálogo](../../../src/lib/vida-matematica.ts) | Conclusão por aluno e fase, respostas em JSON, XP por chave. A verificação atual de disponibilidade aceita qualquer fase existente. | Resolver a oferta autorizada por turma, período e versão em todas as entradas. Preservar identidade dos itens e primeiras respostas. |
| [Roleta](../../../src/app/api/student/games/roleta-matematica/route.ts), [Flash](../../../src/lib/tabuada-flash.ts) e [Contra o Tempo](../../produto/contra-o-tempo.md) | Dados de rodadas separados, gerador próprio e pacotes com regras próprias. | Adaptadores por jogo para o contrato comum. Evitar contar rodadas sem contexto de matrícula ou converter uma partida livre em prova. |
| [Correção](../../../src/lib/teacher-grading.ts) e [painel](../../../src/lib/dashboard-analytics.ts) | Há normalização de texto e acerto por correspondência. O painel atual usa mínimo de cinco respostas em duas atividades e referências de 60% e 80%. | Usar corretores matemáticos específicos. Não normalizar fração e decimal como texto genérico. Separar indicadores históricos de acerto dos níveis do protocolo. |
| [Offline](../../tecnico/offline-e-sincronizacao.md) e [worker do Vida](../../../public/sw-vida-matematica.js) | Preparação, tentativas e sincronização já existem em experiências específicas. O worker de Vida pode guardar HTML da rota do jogo. | Rever HTML personalizado em cache, fila por usuário e troca de conta. Pacote oficial isolado, sem gabarito. |

## Módulos e responsabilidades futuras

| Módulo | Responsabilidade | Fronteira |
|---|---|---|
| Currículo e autoria | Importar versões, apontar inconsistências, ligar metas a itens e recursos, receber pareceres | Só material homologado e vigente entra na prova |
| Oferta | Resolver matrícula, período, objetivo trabalhado, forma e adaptações | Mesma política na vitrine, acesso direto, preparação offline e submissão |
| Coleta | Traduzir ações de cada jogo em respostas e evidências com esquema limitado | Cliente relata ações. Servidor valida contexto, gabarito e elegibilidade |
| Avaliação | Controlar tentativa, blocos, correção, reposição, revisão e encerramento | Impedir segunda entrega válida ou alteração silenciosa de forma |
| 2AFM | Receber evidências elegíveis e configuração imutável, devolver PFMs, motivos, cobertura e versão | Função pura e reproduzível, sem dados clínicos, XP ou dependência de rede |
| Devolutivas | Gerar visões individuais, de turma e agregadas, intervenções e exportações | Aplicar autorização, minimização e supressão antes de serializar |

Usar Route Handlers do App Router e serviços somente de servidor. Antes da implementação, consultar os guias locais de rotas, segurança de dados e PWA na versão instalada em `node_modules/next/dist/docs/01-app/`. A camada de acesso a dados é responsável por revalidar vínculos e devolver apenas os campos autorizados para a tela.

## Modelo lógico proposto

Os nomes são sugestões de engenharia. Reutilizar entidades existentes quando a semântica coincidir. Modelar relações que precisam de integridade e índices em colunas, reservando JSON validado para detalhes variáveis de representação.

| Conjunto | Entidades propostas e garantias |
|---|---|
| Rede e matrícula | `Network` para agrupar escolas autorizadas, sem agregação implícita entre redes. `Enrollment` com escola, turma, aluno, datas e versão de vínculo. Preservar histórico em mudança de turma e impedir vínculos atuais conflitantes segundo a política da rede. |
| Calendário | `AcademicPeriod` com rede, ano, bimestre 1–4, datas, fuso e versão. `SchoolPeriodOverride` para exceções autorizadas. Validar ordem, interseções e relação com o ano de oferta. |
| Fontes | `SourceEdition` com procedência, edição, hash, permissão de uso e páginas. `Skill` e `SkillRevision` com referencial, edição, componente, ano de origem, código e redação. D10 do 2º e D10 do 5º são chaves diferentes. |
| Planejamento | `CurriculumPlacement` liga revisão ao ano ofertado, bimestre, mês, natureza e objetivo observável. `SkillLink` registra tipo, fonte, página, estado e justificativa da correspondência. `ClassCoverage` registra o que foi ensinado. |
| Conteúdo | `ItemRevision` e `StageRevision` imutáveis, `ItemSkill` com exatamente um alvo principal, `AssetRevision` com licença, versão, áudio, descrição e hash. `ReviewDecision` com ator e escopo. Vincular a `GlobalQuestion`, `ActivityQuestion` e desafios da aventura. |
| Avaliação | `AssessmentBlueprint` define distribuição. `AssessmentForm` congela itens, ordem, versão e adaptação. `AssessmentWindow` define aplicação e reposição. `AssessmentAssignment` único por aplicação e matrícula. `Attempt` guarda estado, blocos e revisão. Uma única entrega aceita por atribuição, inclusive entre formas. |
| Evidências | `EvidenceEpisode` liga matrícula, contexto, origem, versão da tarefa, finalidade, bloco e oportunidade. `EvidenceEvent` guarda eventos mínimos ordenados. `Observation` registra dimensão, rubrica, nível, observador, procedência e eventual substituição. |
| Resultados | `FluencyPolicyVersion` publicada e imutável. `FluencyResult` por recorte, dimensão, versão e revisão das entradas. `ResultEvidence` registra inclusão e motivo. `PedagogicalReview` e `Intervention` guardam decisão e acompanhamento. |
| Acessibilidade | `AccessPlan` armazena orientações pedagógicas. `RestrictedSupportRecord` contém informação institucional segregada, quando autorizada. Referenciar na tentativa somente a condição funcional indispensável. |
| Operação | `OutboxJob` para trabalho durável, `AuditEvent` para ações relevantes e `ExportGrant` para downloads privados e temporários. Evitar copiar resposta ou informação sensível para auditoria geral. |

Garantir que escola, turma, aluno, atividade e item pertençam ao mesmo contexto com chaves estrangeiras, restrições únicas e validação transacional. Incluir a escola nas consultas e índices de dados escolares. Conteúdo de rede precisa de autorização explícita de distribuição. O cálculo não recebe nome do aluno nem categoria de deficiência.

## Contrato de coleta para a implementação

O servidor emite identificadores opacos de tentativa, item e oportunidade. O cliente recebe apenas a representação permitida. A tabela especifica a semântica mínima para os adaptadores. As chaves são ilustrativas.

| Evento | Quando ocorre | Campos adicionais permitidos |
|---|---|---|
| `item_ready` | Mídia, controles e alternativa de acesso ficaram utilizáveis | Revisão de mídia, modalidade, estado de disponibilidade |
| `answer_confirmed` | A criança confirma o que resolveu | Resposta tipada, ordem de confirmação, modalidade de entrada, duração ativa aproximada e indicador de interrupção |
| `support_used` | Recurso de acesso ou pista efetivamente usada | Tipo catalogado, momento antes/depois, origem e vínculo com pista fornecida |
| `method_shown` | Montagem ou expressão confirmada em sondagem | Código do passo, operandos autorizados, sequência curta, caminho 1 ou 2 e grau de orientação |
| `method_reported` | Pesquisa após a resposta | Categoria escolhida, outro ou prefiro não responder. Sem texto pessoal obrigatório |
| `comparison_shown` | Criança seleciona e justifica um caminho | Métodos comparados, escolha e motivo estruturado, ou indicação de demonstração ao professor |
| `item_unavailable` ou `item_skipped` | Barreira, expiração, omissão ou interrupção | Motivo do catálogo e estado da tentativa |
| `observation_reviewed` | Professor confirma julgamento por PFM | Exclusivo do servidor após autorização, dimensão, nível ou pendência, critério, versão e autor |
| `submission_accepted` | Servidor confirma a entrega | Recibo, instante de servidor, versão da entrega e estado da correção |

Campos comuns do envio incluem versão do esquema, identificador único de evento, tentativa, oportunidade, sequência e lote. O servidor deriva aluno, escola, turma, bimestre, item real, política e finalidade a partir da sessão e da atribuição. Rejeitar campos extras, valores impossíveis, volumes excessivos, eventos fora da sequência e referências de outra tentativa. Não confiar em nota, tempo absoluto, nível, XP, correção ou perfil informados pelo navegador.

**Exemplo de percurso sintético.** No B2 do 2º, a criança confirma [100, 50, 50] centavos para uma meta de 200. O servidor confere estoque e soma e registra um acerto inicial. A segunda montagem [100, 100] é uma demonstração adicional na mesma oportunidade. A professora observa que a criança trocou duas moedas de 50 por uma de 100 e registra o critério atingido. Reenviar o lote devolve o recibo. Permanecem um item de precisão e no máximo uma observação vigente por dimensão naquela sondagem.

**Relógio.** Separar apresentação, narração, pausa, execução e explicação. Medir intervalos com relógio monotônico do dispositivo, sem tratar a duração como autoridade. Iniciar depois de a tarefa estar utilizável. Interromper em aba oculta, pausa ou carregamento, sinalizar interrupções e relógio inconsistente. Se não for possível separar leitura e raciocínio, marcar tempo não comparável. No piloto, usar apenas para revisão contextual, sem alterar o nível. Não coletar cada toque.

### Integração e APIs sugeridas

| Operação | Responsabilidade do servidor |
|---|---|
| `GET /api/student/learning-path` | Devolver ofertas do aluno por período, versões e recursos permitidos, sem perfil restrito |
| `POST /api/student/assessments/{assignment}/start` | Abrir ou retomar a tentativa válida. Fixar versão e emitir autorização limitada. |
| `POST /api/student/attempts/{id}/events` | Aceitar lotes idempotentes. Responder último número confirmado e lacunas, sem resultado antecipado de prova. |
| `POST /api/student/attempts/{id}/finish` | Verificar integridade, fechar a tentativa e devolver recibo ou conflito recuperável. |
| `POST /api/teacher/observations` | Conferir vínculo e versão da rubrica. Preservar revisão anterior, agendar recálculo. |
| `GET /api/teacher/fluency` | Exigir turma e período autorizados. Entregar contagens, evidências, motivos e pendências conforme o papel. |
| `POST /api/curriculum/releases` | Validar revisão independente, escopo de publicação e vigência, com registro de auditoria. |

Cada jogo atual pode manter sua API e chamar o mesmo serviço de evidências. Uma nova rota genérica não deve permitir contornar a validação específica do jogo. Revalidar sessão, papel, vínculo escolar ativo, origem das mutações e autorização por objeto. Limitar tamanho, frequência e paginação. Respostas privadas com `Cache-Control: private, no-store`. Sem respostas, tokens ou nomes em URLs, telemetria ou mensagens de erro.

### Integridade, fila e reprocessamento

1. Reservar uma tentativa por atribuição com controle de concorrência. Exigir identificadores idempotentes e unicidade de evento e sequência por tentativa. Mesmo ID e mesmo conteúdo devolvem o recibo anterior. Mesmo ID com outro conteúdo gera conflito para revisão. Lotes incompletos não finalizam.
2. Gravar submissão, respostas, vínculo das evidências e tarefa de cálculo na mesma transação curta. Preservar `ActivitySubmission`, `clientAttemptId` e `XpEvent.sourceKey` quando aplicáveis. XP de treino usa chave própria e nunca é gerado pelo recálculo. Aplicar restrições no banco e repetição limitada para conflitos transacionais transitórios.
3. Um consumidor reservado lê tarefas com bloqueio temporário, limite de tentativas, recuperação após interrupção e fila de falhas. Chave de cálculo inclui recorte, versão da regra e revisão das entradas. Resultado em atraso não pode sobrescrever revisão recente. Exibir “em processamento” e instante da última atualização.
4. Correção docente, anulação ou revisão de regra criam nova revisão. Preservar histórico conforme retenção, manter ponteiro da vigente, permitir comparação e reversão. Reprocessar somente recortes afetados e conciliar contagens de eventos, recibos e resultados.

### Offline e dispositivos compartilhados

- **Treino.** Preservar preparação online, progresso e envio posterior. Usar IndexedDB por conta, atividade e versão, fila confirmada por recibo e botão de sincronização. Revisar os dados legados em localStorage e os service workers antes de migrar. A exceção de gabarito local do Contra o Tempo permanece restrita a prática.
- **Prova.** Preferir início autenticado, mídia verificada e salvamento incremental. Suportar interrupção sem perder a tentativa, sem chaves de correção, ranking ou ficha restrita no aparelho. Definir com a rede validade, tolerância e revisão de envios tardios. Nenhum relógio offline prova o momento da solução.
- **Troca de conta.** Usar somente recursos públicos estáticos no cache compartilhado. Bloquear leitura cruzada, limpar dados confirmados e avisar sobre fila pendente antes de sair. Exigir reautenticação da mesma conta para retomar. Uma chave de armazenamento com ID de usuário não fornece sigilo. Em dispositivo compartilhado sem proteção local demonstrada, desabilitar persistência privada offline da prova e oferecer alternativa assistida. Testar sessão expirada, equipamento perdido, falta de espaço e limpeza do navegador.
- **Conflitos.** Um segundo aparelho não cria outra entrega. Conflito divergente, fechamento offline, troca de turma e versão expirada levam a revisão restrita. Evitar apagar a cópia pendente antes da resolução. A janela já usada pelo Contra o Tempo não define a política da prova.

## Escala, bibliotecas e custo

| Momento | Escolha | Justificativa e condição |
|---|---|---|
| Primeiro ciclo | TypeScript, Next.js, Prisma, PostgreSQL/Neon e SQL agregado | Uma implementação do cálculo, validação próxima dos dados e teste reproduzível. Reutilizar pdf-lib e exportação já existentes, com filtragem anterior à geração. |
| Entrada e testes | Avaliar [Zod](https://zod.dev/) para contratos, testes nativos do Node e [fast-check](https://fast-check.dev/docs/introduction/) para propriedades | Usar a mesma definição de formato em adaptadores e servidor. Testar geradores, cortes, duplicação e limites. Adotar biblioteca após verificar manutenção, licença e benefício. |
| Interface | HTML semântico, SVG e Web Audio quando necessários, IndexedDB, [Playwright e axe](https://playwright.dev/docs/accessibility-testing) | Controlar peças e passos discretos, garantir navegação e simular perda de rede. Acrescentar teste humano com leitor de tela. |
| Calibração | Ambiente Python isolado com pandas para tabelas e [statsmodels](https://www.statsmodels.org/stable/generated/statsmodels.stats.inter_rater.cohens_kappa.html) para concordância | Análise por lote com amostra minimizada e pseudonimizada. Versionar dados de teste, script, dependências e parecer. Sem acesso geral ao banco operacional. |
| Se houver necessidade online comprovada | Serviço Python com FastAPI, contrato autenticado e versionado, separado do Next.js | A [Vercel documenta Next.js e Python juntos](https://vercel.com/kb/guide/python-backend-on-vercel). Avaliar [runtime Python](https://vercel.com/docs/functions/runtimes/python), [limites das funções](https://vercel.com/docs/functions/limitations), disponibilidade no plano, região, custo, privacidade e tempo de inicialização em homologação. |

A configuração atual é de Next.js. A opção com Python requer serviço, dependências, rotas e validação de implantação próprias. Não chamar Python a cada clique ou executar treinamento em uma requisição do aluno. Se a análise puder ocorrer por lote, dispensar a API adicional. Aprendizado de máquina só merece estudo após haver pergunta clara, rótulos humanos confiáveis, comparação com a regra simples, validação em outras turmas e revisão ética. Não inferir deficiência ou estratégias invisíveis por padrão de cliques.

**Dimensionamento de exemplo, sem pretensão de estimar a rede.** Com 1.000 alunos, 12 itens por forma, 4 provas e 5 eventos médios por item, há 240 mil eventos de prova por ano, fora os treinos. Com 500 alunos enviando um lote a cada 25 s, são 20 requisições/s em média. Ensaiar também o pico simultâneo de abertura, conclusão e reconexão. Medir tamanho real das linhas, índices, mídia e backups antes de estimar custo.

- Indexar vínculos por escola, turma e vigência, eventos por tentativa e sequência, resultados por escola, período, turma, dimensão e versão. Paginar detalhes, materializar resumos por turma e invalidar apenas os afetados. Não varrer todo o histórico a cada abertura de painel.
- Usar conexões adequadas ao ambiente de funções e orçamento de concorrência do banco. Analisar consultas e gargalos em homologação. Distribuir mídias estáticas versionadas separadamente dos lotes de evidência. Separar mídia pública de material reservado de prova.
- Medir latência p50/p95, erros, fila mais antiga, conflitos, perda de sincronização, custo por turma, itens sem referência e cobertura por PFM. Logs operacionais usam IDs de correlação e códigos de motivo. Ampliar processamento ou particionar tabelas apenas com gargalo medido.
