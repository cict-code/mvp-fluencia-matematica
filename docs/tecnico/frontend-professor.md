# Frontend do professor

A área `/professor` usa o login JWT existente, exige o papel `TEACHER` e usa o endpoint de logout compartilhado. As páginas abaixo consultam e alteram dados no Postgres por `/api/teacher/*`. O provedor de dados recarrega a visão do servidor depois de cada mutação; não usa `localStorage`. As APIs, validações e migração estão em [Backend do professor](backend-professor.md).

| Rota | Comportamento |
| --- | --- |
| `/professor` e `/professor/dashboard` | A entrada redireciona ao [dashboard](dashboard-professor.md), com turma, ficha dos alunos, metas, Tabuada Flash e exportações CSV/PDF. |
| `/professor/roleta-matematica` | [Diagnóstico da Roleta](../produto/roleta-matematica.md), com recorte de turma, aluno e período e exportação CSV. |
| `/professor/matriz-curricular` e `/professor/fluencia` | Planejamento, avaliação e diagnóstico do [piloto local](piloto-curricular.md). |
| `/professor/atividades` | Lista atividades do professor, de todas as turmas, da mais recente à mais antiga, com busca, filtros e paginação de 8. |
| `/professor/atividades/novo-quizz` | Salva e publica uma atividade Contra o Tempo para uma turma atribuída, com título, descrição, datas e tema opcional. Exige 10 a 30 questões objetivas ou verdadeiro/falso e mostra tempo estimado. Questões criadas na atividade começam com a série da turma selecionada. |
| `/professor/atividades/novo-tabuada-flash` | Configura operações, tabuadas e níveis; mostra exemplos e distribuição; gera uma atividade Tabuada Flash com 10 a 30 questões fixas. Uma nova versão copia a configuração, sem editar as questões anteriores. |
| `/professor/atividades/[id]` | Mostra metadados, alunos, envios, situação, botão de abertura/fechamento e gaveta com o gabarito. |
| `/professor/atividades/[id]/[submissionId]` | Mostra respostas do aluno e permite corrigir subjetivas com observação. |
| `/professor/banco-de-questoes` | Mostra questões publicadas de qualquer escola, com autor, escola, filtros, paginação e modal de detalhes. Em “Minhas questões”, o professor cria, edita, publica, retira da publicação e exclui as próprias questões. |
| `/professor/turmas` | Mostra as turmas atribuídas em cartões clicáveis. |
| `/professor/turmas/[id]` | Lista alunos reais da turma com busca, filtro, paginação, criação, edição, inativação, exclusão lógica e redefinição de senha. |

### Banco de questões globais

Uma questão global é cadastrada uma vez e pode ser reutilizada em atividades. **Salvar rascunho** mantém a questão disponível só para o autor, inclusive na gaveta do banco durante a criação de uma atividade. **Publicar questão** disponibiliza a questão a professores de qualquer escola. O banco exibe o nome e a escola do autor. A publicação exige confirmação no formulário e nas ações das questões próprias. Voltar a rascunho retira a questão do banco compartilhado e preserva as cópias já usadas.

No formulário, selecione **Série** antes de **Assunto**. O 2º e o 5º ano oferecem sugestões dos programas curriculares usados na matriz, com grafias equivalentes agrupadas. **Outro** permite digitar um assunto próprio e editar assuntos cadastrados anteriormente. As demais séries também aceitam assuntos personalizados. No banco, o filtro **Assunto** pode ser combinado com a série, o tipo e a pesquisa por texto.

Na criação da atividade, o banco global abre em gaveta à direita, com busca por assunto/enunciado, filtro de série e “Ver mais” a cada 30 itens. Ao adicionar uma questão, o editor cria uma cópia independente, que pode ser alterada sem mudar o banco global. A gaveta de questões da atividade também abre pela direita. As duas entram com animação deslizante, desativada para quem prefere movimento reduzido. O rádio de gabarito objetivo tem nome acessível sem sobrepor a letra da alternativa.

A resposta subjetiva pode ter texto esperado opcional em atividades legadas. O servidor normaliza acentos, maiúsculas, pontuação e espaços; correspondência exata é correta automaticamente. As demais respostas preenchidas aguardam correção manual, que tem prioridade. A comparação não entende sinônimos, unidades ou expressões equivalentes. O banco geral só envia gabaritos aos professores; o pacote de partida do Contra o Tempo envia o gabarito ao aluno autorizado para correção offline imediata, conforme o [contrato do jogo](../produto/contra-o-tempo.md).

Turmas, alunos, questões globais e atividades agora são registros do banco. O código criado para um novo aluno permite login com senha inicial `12345678` e exige troca no primeiro acesso. A exclusão lógica só é permitida sem respostas; com histórico, o aluno pode ser inativado. Na gestão de turmas, o professor vê as turmas atribuídas. O histórico de atividades preserva os envios de suas próprias publicações. O banco global mostra publicadas de todas as escolas e rascunhos próprios.

O Contra o Tempo e o Tabuada Flash enviam submissões, respostas e XP às tabelas existentes, após aplicar suas migrações. O detalhe do Tabuada Flash resume acertos e tempo por operação, tabuada, nível e aluno. Os registros fictícios que a prévia anterior guardou no navegador não são importados. A paginação e os filtros atuais são feitos no navegador após a carga autorizada; para escala maior, devem passar às consultas do servidor.

Na matriz do professor, o botão **?** ao lado do título abre a ajuda do Planejamento. Ela apresenta o acompanhamento da turma e a proposta futura de liberar histórias do Vida Matemática por habilidade trabalhada. Para apresentações, **Ctrl + Shift + L** alterna a visibilidade da aba Laboratório 2AFM enquanto a matriz estiver aberta.
