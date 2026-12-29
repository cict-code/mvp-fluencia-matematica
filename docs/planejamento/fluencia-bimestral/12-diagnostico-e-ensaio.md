# Como testar as oito etapas juntas

[Resumo](README.md) · [Plano das oito etapas](10-etapas.md) · [Jornada do aluno e avaliação](11-piloto-aluno-e-avaliacao.md)

**Ambiente local de ensaio · 2º e 5º ano · quatro bimestres · critérios experimentais.** Use apenas dados fictícios. As turmas **A** servem para conduzir uma aplicação inédita em uma base nova. As **B** permitem demonstrar o diagnóstico imediatamente. Comece pela B se o tempo da reunião for curto.

## Abrir o ambiente

Com os [pré-requisitos locais](10-etapas.md#como-abrir-o-piloto) instalados, execute na raiz do projeto, sem outra instância do Next em execução.

```bash
PILOT_TEST=fresh npm run pilot:local
```

Defina uma senha descartável de pelo menos dez caracteres para as contas abaixo. Aguarde o servidor e abra o [login local](http://127.0.0.1:3102/login). Para alternar entre aluno e professor, use perfis diferentes do navegador ou saia antes de trocar de conta. Para um ensaio do zero, use também um perfil novo do navegador. O jogo guarda progresso local.

| Conta | Onde começar | O que conferir |
|---|---|---|
| `professor@piloto.test` | [Diagnóstico](http://127.0.0.1:3102/professor/fluencia) ou [Matriz](http://127.0.0.1:3102/professor/matriz-curricular) | Turmas A e B da Escola Horizonte |
| `ITA2026.0002` e `ITA2026.0005` | [Atividades](http://127.0.0.1:3102/aluno/atividades) | Missões, prova e orientação das turmas A |
| `coordenacao@piloto.test` | [Indicadores](http://127.0.0.1:3102/coordenacao/fluencia) ou [Matriz](http://127.0.0.1:3102/coordenacao/matriz-curricular) | Agregados por turma, planejamento e apoios |
| `secretaria@piloto.test` | [Rede](http://127.0.0.1:3102/rede-piloto) | Indicadores das escolas autorizadas e decisões |
| `ipe@piloto.test` | [Diagnóstico](http://127.0.0.1:3102/professor/fluencia) | Somente turmas da Escola Ipê |
| `visitante@piloto.test` | Diagnóstico | Docente sem turma vinculada |

**Persistência.** Encerre com Ctrl+C. Cada uso de `PILOT_TEST=fresh` cria outra base em `.pilot-local/ensaio.*`. Para retomar sempre a mesma demonstração use `npm run pilot:local` desde a primeira sessão. Essa opção usa `.pilot-local/demo`, preserva lançamentos e pode conter testes anteriores. As bases ficam no disco, fora do Git. Os processos usam socket privado PostgreSQL, escutam a aplicação apenas na máquina local e recusam o piloto em produção e na Vercel. Não use comandos avulsos de migração com as credenciais habituais do projeto.

## Roteiro rápido da reunião · turmas B

1. **Conferir a cobertura.** No painel do professor escolha **Ver relatório**, 2º ano B, 1º bimestre. A carga inicial apresenta 34 entregas em 36 matrículas, 33 revisões e 30 perfis completos. Falta de entrega, revisão pendente e dimensão sem evidência têm significados diferentes.
2. **Justificar uma etiqueta.** Filtre por **Perfil parcial**. Abra uma ficha, leia a pendência e expanda **Respostas e sondagens**. Confira pergunta, gabarito, primeira resposta, apoios utilizados e a referência curricular. Em **Conferir o cálculo e as revisões**, compare as quatro sondagens, os cortes e o resultado reproduzido. Veja a prática e os outros bimestres separadamente.
3. **Planejar uma intervenção.** Registre dimensão, ação e data para reavaliar. Retorne à turma, filtre por **Ação em aberto**, abra a ficha e registre o resultado da observação. Esse acompanhamento preserva a revisão da prova. Use PDF individual para discutir a orientação com a equipe autorizada.
4. **Investigar uma habilidade.** Em **Habilidades**, escolha **Investigar erros**. O recorte considera respostas independentes das provas revisadas. Pista e omissão ficam fora. A leitura do enunciado não constitui pista. Use **Abrir avaliações** para conferir o caderno e **Diagnóstico 2AFM** para retornar com a mesma turma e o mesmo período.
5. **Testar uma regra.** Em **Simular cortes**, mude o nível 3 de 75 para 76. Na carga inicial desse recorte, 12 dos 33 perfis mudam em pelo menos uma dimensão. Três observações de quatro representam exatamente 75%. Restaure os cortes. O cálculo em lote é temporário. A prova, o histórico, a exportação e a devolutiva continuam usando os registros originais.
6. **Conferir a visibilidade.** Na coordenação compare o 2º A e o B. Na Secretaria selecione o 2º e depois o 5º ano, alterne o período e baixe o CSV. Verifique a ausência de identificação dos estudantes. Abra **Registrar decisão** e proponha uma revisão dos cortes com equipe responsável, versão, critério de aceite e data para rever. O registro mantém a data de criação e a vigência proposta. Cada nova decisão é acrescentada ao histórico da conta. A tela mostra as últimas 60. Nenhuma decisão muda a regra automaticamente.

## Roteiro completo · turmas A

| Etapa | Ação | Resultado verificável |
|---|---|---|
| 01 | Na matriz do 2º A, B1, buscar EF01MA19 | Conferir a retomada em F04, página 83, e localizar a ocorrência no mês |
| 02 | Ajustar calendário com a coordenação e marcar o que foi trabalhado com o professor | Cobertura reaparece ao reabrir o planejamento e ao conferir a prova |
| 03 | Experimentar a rubrica no laboratório da matriz | Simulação de exemplo separada da turma e dos resultados reais do ensaio |
| 04 | Em Apoios, configurar uma preferência para o aluno. No mapa do Vida Matemática, executar uma missão da série | Observar narração, recursos de acesso e evidências da primeira resposta, inclusive quando a criança corrige |
| 05 | Professor confere cadernos, objetivos e abrangência e publica em Avaliações. Aluno responde, pausa, retoma e entrega | 10 itens no 2º ou 12 no 5º, em dois blocos, com quatro sondagens. Sem etiqueta até a revisão |
| 06 | Revisar as sondagens, deixar ausentes as observações sem evidência, confirmar a compreensão quando couber e liberar a devolutiva | A orientação chega ao aluno. O perfil revisado é consultado pelo docente. Para reposição, seguir a [regra da aplicação](11-piloto-aluno-e-avaliacao.md) antes da liberação |
| 07 | Abrir Diagnóstico 2AFM na mesma turma, verificar ficha, planejar apoio e baixar PDF ou CSV | Prática e prova ficam separadas. A turma A permanece protegida nos agregados |
| 08 | Conferir o resultado da turma B, registrar uma decisão e preencher a ficha de validação abaixo | Distinguir o ensaio técnico do aceite pedagógico e operacional |

## Critérios e limites

- **Modelo.** A versão 2026.1 usa o 2AFM 0.1. O limite de 25% sinaliza atenção no nível inicial. Os níveis seguintes começam em 50%, 75% e acima de 90%. A precisão usa acertos elegíveis. Eficiência considera o processo. Flexibilidade considera estratégias e adaptação. Nas duas últimas, o cálculo conta observações que alcançam cada patamar da rubrica. O tempo isolado não define o nível. Cobertura insuficiente pode impedir a classificação. Ver [motor](../../../src/lib/pilot/analysis.ts).
- **Rastreabilidade.** O caderno e as respostas confirmadas ficam vinculados à tentativa. Cada revisão nova gera um registro com autoria, versão, observações, cortes e resultado. A tela reproduz os níveis da versão suportada e conserva os valores gravados. Versões arquivadas ficam fora do simulador atual. Registros antigos sem log podem não ter reconstrução histórica completa. As ações ficam ligadas à versão da tentativa em que foram propostas.
- **Acesso.** O [servidor](../../../src/lib/pilot/report-server.ts) revalida sessão, perfil, matrícula, escola, vínculo e período. O professor acessa turma e estudante. Coordenação consulta o agregado da turma. A Secretaria consulta o agregado por escola concedida, série, ano e bimestre. A tela pública `/sec/` mantém sua demonstração independente. Consultas e exportações geram eventos de auditoria. O servidor gera o CSV e o PDF novamente com as permissões do solicitante. Os filtros de busca e situação da lista não restringem o arquivo da turma. Para uma pessoa, exporte de dentro da ficha.
- **Proteção provisória.** Entram nos agregados turmas com pelo menos dez perfis revisados da versão atual. Cada indicador mostra a parcela nos níveis 3 e 4 entre quem tem nível naquela dimensão. Suprimir quando houver menos de dez em qualquer lado da comparação, inclusive no complemento. O retorno não traz contagens, laudos, apoios individuais ou respostas. O mesmo critério vale nos arquivos. O limite precisa de homologação e de testes de inferência entre períodos antes de usar dados reais.

## Ensaio técnico reproduzível

Execute com o servidor parado. A restauração exige também `pg_dump`, `pg_restore` e `sha256sum`.

```bash
npm run test:pilot
npm run pilot:verify
```

O [verificador](../../../scripts/verify-rehearsal.ts) usa um cluster novo e senha aleatória. O [inicializador](../../../scripts/pilot-local.sh) aplica as migrações, cria as duas escolas e restaura um dump em um segundo banco vazio no mesmo cluster. Compara o conteúdo ordenado de cada tabela pública por digest. Depois, confere tentativas válidas, entregas, perfis parciais e reproduz os resultados das revisões. Não substitui um ensaio de recuperação de infraestrutura da rede.

| Verificação local | Resultado observado |
|---|---|
| Testes automatizados | 30 casos em três arquivos, incluindo proteção de grupos, simulação e exportação |
| Restauração e reprodução | 33 tabelas conferidas. 144 estudantes nas quatro turmas B, 16 aplicações, 528 revisões reproduzidas |
| Chromium, 2º A | Apoios, publicação, narração, pausa, retomada, entrega, revisão, devolutiva e prática. Missão concluída sem conexão e sincronizada ao voltar. Três reenvios mantiveram quatro evidências, três delas corretas |
| Chromium, 5º A | Reposição no 3º bimestre, bloqueio da tentativa substituída e reenvio de resposta pendente após reconexão |
| Relatórios | Consulta, simulação, registro e conclusão de ação, PDF, CSV, supressão, isolamento entre escolas e perfis, registro de decisão e preservação da revisão anterior após nova análise |
| Tempo local | No último lote de 20 consultas sequenciais à API de turma, p95 de 96 ms. Em 31 comandos bem-sucedidos da API de avaliação, p95 de 61 ms nos registros do servidor. Ambiente de desenvolvimento aquecido, sem carga concorrente controlada e sem medir renderização ou latência da rede municipal |
| Interface | Verificação em navegador de desktop e larguras emuladas de 375 e 360 px. Falta validar legibilidade, toque, áudio e acessibilidade com usuários e equipamentos da rede |

### Ficha para a próxima validação

Registrar por cenário a data, versão, equipe, aparelho, navegador, conexão, início, término, número de tentativas, entregas confirmadas, falhas, duplicações, tempo de recuperação, p95 e observações de acessibilidade. Usar códigos de ensaio e evitar dados pessoais.

| Cenário pendente | Responsável sugerido | Evidência para aceite |
|---|---|---|
| Origem dos itens e rubrica | Formadores e docentes | Localizar a fonte, explicar uma etiqueta, comparar duas correções independentes e registrar divergências |
| Inclusão e equipamentos | Equipe de inclusão e escola | Completar o percurso com os apoios indicados e conferir leitura, contraste, foco, toque e voz no aparelho da rede |
| Carga e falhas | Equipe técnica | Acordar concorrência, medir tempo ponta a ponta e testar perda de conexão, duplicação e recuperação em ambiente isolado |
| Acesso e recuperação | Gestão de dados e infraestrutura | Aprovar permissões, supressão, retenção, descarte, auditoria, restauração e plano de retorno antes de qualquer migração operacional |

**Plano reserva.** Antes da reunião, abrir uma turma B e guardar o PDF fictício da turma, uma ficha individual e o CSV agregado em equipamento autorizado. Se faltar rede, usar os arquivos para discutir origem e critérios. Se a conexão cair durante a prova, manter a aba aberta, aguardar reconexão e conferir a confirmação antes de avançar. A avaliação depende de conexão para prosseguir. Não reiniciar o servidor com envio pendente. Slides, homologação e publicação ficam fora desta entrega.
