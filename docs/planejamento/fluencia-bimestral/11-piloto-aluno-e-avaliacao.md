# Etapas 04 a 06 · Como testar a jornada de um bimestre

[Resumo](README.md) · [Oito etapas e contas de acesso](10-etapas.md#como-abrir-o-piloto) · [Critérios de avaliação](04-avaliacao.md) · [Rubrica do 2AFM](05-2afm.md)

O professor já pode conferir as questões, publicar uma avaliação, revisar demonstrações e devolver uma orientação. O piloto usa apenas a escola fictícia na máquina local. O planejamento municipal orientou a autoria. A equipe pedagógica ainda precisa conferir a redação, os distratores, os vínculos, a equivalência das reposições e os níveis antes de qualquer aplicação real.

## Ensaio sem consumir a demonstração

Na raiz do projeto, execute um dos comandos abaixo e escolha uma senha descartável. Não execute os dois ao mesmo tempo.

- `PILOT_TEST=fresh npm run pilot:local` inicia um ensaio com banco vazio e cria as contas fictícias. Cada execução cria uma pasta independente em `.pilot-local/ensaio.*` e preserva a anterior.
- `npm run pilot:local` abre o banco local persistente da apresentação. Mantém os registros das etapas 01 a 03 e aplica as migrações locais pendentes.

Acesse [o login](http://127.0.0.1:3102/login). Use um perfil de navegador por papel ou saia antes de trocar de conta. Não cadastre dados reais. Encerre com Ctrl+C. Os arquivos temporários do banco e da narração ficam fora do Git. A inicialização usa o PostgreSQL instalado localmente e o Next vinculado ao endereço de loopback. Nenhum comando de migração separado é necessário.

## Demonstração em sala

| Passo | Conta e tela | O que observar |
|---|---|---|
| 1 | `coordenacao@piloto.test` → Matriz curricular → Apoios | Escolher o 2º ano, habilitar menos movimento e ajustar a validade. Rever o calendário em Planejamento. |
| 2 | `professor@piloto.test` → Matriz curricular → Avaliações | Selecionar o primeiro bimestre. Conferir os dois cadernos, páginas do programa, cobertura e apoios. Confirmar a conferência e publicar. |
| 3 | `ITA2026.0002` → Vida Matemática | No Módulo 1, abrir A banca das frutas, escolher Mariana ou Souzinha, dar uma primeira resposta incorreta e concluir após a pista. Em seguida, abrir Atividades. |
| 4 | Mesma conta → Avaliação bimestral | Treinar os controles, iniciar, ouvir e confirmar a primeira resposta. Demonstrar uma conta, pausar, recarregar e retomar. Completar os blocos e entregar. |
| 5 | Professor → Evidências e depois Avaliações | Comparar o registro do jogo com a prova. Abrir as sondagens, conferir os cálculos, registrar apenas as rubricas observadas e escolher a próxima ação. Salvar e liberar a orientação. |
| 6 | Aluna → Atividades | Recarregar a tela e escolher o bimestre. O próximo passo aparece em linguagem simples, sem classificação pública. |
| 7 | Professor e `ITA2026.0005` | Repetir no 5º ano, terceiro bimestre. No mapa do jogo, mostrar A horta e o desconto no Módulo 3. Para ensaiar uma barreira de acesso, interromper a tentativa e abrir reposição com o motivo correspondente. |

## 04 · Experiência do aluno e acessibilidade

Na página Atividades, a área de avaliações abre um bimestre com tentativa em andamento ou disponível. Na ausência de tentativa ativa, mostra o último bimestre com avaliação ou usa o calendário. É possível mudar o bimestre fora da prova. No piloto de apresentação, Ctrl + Shift + L mostra ou oculta o menu de contraste, tamanho da letra e movimento. A preferência local fica separada por conta no navegador. Restaurar volta às opções fornecidas pela escola.

A coordenação registra recursos e vigência por matrícula. O cadastro contém opções pedagógicas, sem diagnóstico clínico. As opções de leitura, pausas e demonstração oral orientam a equipe. A leitura e as pausas permanecem disponíveis para todos. Um plano expirado não configura automaticamente o dispositivo. O professor deve rever a validade e combinar demonstrações com a criança.

A leitura sob demanda procura uma voz local pt-BR. Na falta dela, o navegador solicita o áudio autorizado ao servidor local. O [preparador](../../../scripts/prepare-voice.ts) separa textos fixos e o [sintetizador](../../../scripts/pilot-voice.py) usa Python 3 e a biblioteca de sistema libespeak-ng.so.1. O primeiro preparo de 364 falas ocupa aproximadamente 209 MB nesta versão. As seguintes reutilizam os arquivos WAV pelo resumo do texto. O caminho dos arquivos é privado. Para questões reservadas, o servidor verifica se o trecho corresponde à questão atual da tentativa ativa antes de responder. Os cálculos escritos pelos alunos não são narrados nem enviados a geradores.

**Limite do ensaio** · A voz sintética requer revisão humana de pronúncia e ritmo, sobretudo em números decimais e símbolos. Verifique a saída de som no aparelho da reunião. Sem voz do dispositivo e sem acesso ao servidor, peça apoio de leitura. Os roteiros clássicos não estão no lote de áudios alternativos. A validação com usuários de leitores de tela e dispositivos assistivos permanece pendente.

## 05 · Vida Matemática

| Módulo no jogo | 2º ano | 5º ano |
|---|---|---|
| Módulo 1 | A banca das frutas | A feira e a entrega |
| Módulo 2 | A lojinha da escola | A padaria e as embalagens |
| Módulo 3 | O mural de coleções | A horta e o desconto |
| Módulo 4 | As bandejas do lanche | A mostra de projetos |

Os [oito capítulos](../../../src/lib/pilot/chapters.ts) reutilizam os personagens e cenários do projeto. Os 33 desafios apontam para uma ocorrência por código, série, bimestre e, quando necessário, mês. O aluno pode praticar qualquer módulo da sua série durante o ensaio. Consulte a [liberação diária por habilidade prevista para as novas fases](../../produto/vida-matematica.md#liberação-diária-por-habilidade). Os registros antigos ficam separados pelos identificadores das fases. No 5º, use **Ctrl + Shift + L** para mostrar o botão **Histórias anteriores** e acessar o acervo clássico.

Cada nova missão tem 50 XP provisórios na primeira conclusão. Repetir não duplica a recompensa. O servidor valida a série e a sequência das respostas, preserva a primeira escolha e registra novas tentativas por desafio. Após abrir uma fase, é possível continuar uma partida sem rede e enviar a conclusão ao reconectar. Usar o mesmo perfil e dispositivo até confirmar o envio. A abertura inicial exige acesso e o armazenamento do navegador precisa estar disponível.

## 06 · Aplicação e reposição

Os [cadernos](../../../src/lib/pilot/forms.ts) seguem as cotas da matriz de avaliação. Cada ano tem quatro aplicações e quatro versões alternativas. No 2º são 10 itens por versão, no 5º são 12. Ao todo há 88 posições de avaliação inicial e 88 de reposição com variações de dados, contexto ou alternativas. As versões compartilham estruturas de questão. A comparabilidade ainda depende da equipe de especialistas.

1. **Publicar** congela a lista de participantes, a série, a versão e os cadernos A e R. O calendário e os registros de trabalho são apresentados ao professor. Para permitir o ensaio local em qualquer mês, a abertura é manual e imediata, com prazo de 1 a 15 dias. A plataforma ainda não garante que os conteúdos tenham sido ensinados.
2. **Confirmar** registra a resposta inicial, uma eventual dica matemática anterior e a ativação da leitura. O servidor entrega um item por vez, sem gabarito. Depois da confirmação, quatro questões convidam a indicar dois caminhos e cálculos opcionais. A criança pode mostrar o processo presencialmente. A escolha de um nome de estratégia não atribui uma rubrica.
3. **Pausar** preserva confirmações aceitas. Há uma pausa automática entre os dois blocos. Rascunhos não confirmados ficam sujeitos a perda. Ao falhar uma confirmação, o navegador tenta proteger um envio por vez na sessão da aba e reenviar ao reconectar. A versão da tentativa impede sobrescrita por outra aba. Não feche a aba, não troque de conta e não reinicie o servidor enquanto houver pendência. Se o navegador não permitir armazenamento, a pendência fica somente em memória. A prova exige conexão para avançar e não aceita uma entrega fora do prazo.
4. **Repor** invalida a aplicação anterior com motivo, preserva seu histórico e abre R. A ausência exige que o prazo tenha terminado sem início. Há apenas uma reposição por estudante e uma única tentativa válida. Depois da primeira devolutiva da aplicação, a reposição fica bloqueada. Resolver as ausências antes de liberar.
5. **Revisar** exige entrega. Cada sondagem tem campos independentes de eficiência e flexibilidade. Deixar sem observação o que não foi demonstrado. A precisão considera primeiras respostas elegíveis. O cálculo usa os eixos e as famílias do caderno aplicado e os cortes experimentais da versão 0.1. O laboratório da etapa 03 permanece independente. A revisão não altera o XP.
6. **Liberar** envia a ação sugerida ao estudante quando não há tentativas com prazo aberto aguardando conclusão. Um perfil parcial pode receber orientação pedagógica sem virar uma etiqueta oficial. Os níveis ficam no ambiente docente.

## Verificação e próximos critérios de aceite

Rodar `npm run test:pilot`. Os testes cobrem importação, mínimos e cortes, as cotas e sondagens dos 16 cadernos, os oito capítulos, o registro de erros antes da correção e o bloqueio de alteração após confirmação. A sessão de navegador deve incluir a repetição de uma entrega, a tentativa de uma conta sem vínculo, uma perda de rede e a reposição do 5º ano.

Antes de ampliar, validar os itens e os áudios com os formadores, comparar a rubrica entre avaliadores, definir janelas oficiais e aceite tardio, revisar as condições de uso em equipamentos compartilhados e homologar retenção e acesso. Para conferir painéis, exportações e decisões, siga o [roteiro integrado das etapas 07 e 08](12-diagnostico-e-ensaio.md).
