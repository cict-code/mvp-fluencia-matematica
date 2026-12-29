# Atividades offline e sincronização

O manifesto permite instalação em navegadores compatíveis. A capacidade de preparar, retomar e enviar uma atividade depende do jogo, da abertura prévia com conexão e do armazenamento disponível no aparelho.

| Experiência | Comportamento implementado |
| --- | --- |
| [Contra o Tempo](../produto/contra-o-tempo.md) | Prepara pacote, gabarito e ticket da atividade online. Service worker e IndexedDB permitem reabrir uma partida preparada. O relógio continua. O cliente reenvia a tentativa ao reconectar ou por ação manual. Prevalece a primeira submissão confirmada. O ticket de uma partida preparada antes de fechar continua válido dentro de seu prazo. |
| [Vida Matemática](../produto/vida-matematica.md) | Usa service worker com escopo da rota e armazenamento local por aluno para progresso e conclusões pendentes. Tenta confirmar ao recuperar a conexão. O servidor corrige e registra uma conclusão por fase e aluno. |
| [Tabuada Flash](../produto/tabuada-flash.md) | Tem feedback local da resposta. Preparação e confirmação usam a API. Ainda carece de empacotamento offline e fila persistente. |
| [Roleta Matemática](../produto/roleta-matematica.md) | Gira e valida rodadas no servidor. O navegador guarda o identificador da partida e consulta o estado quando volta a acessar o jogo com conexão. |
| [Avaliação bimestral do piloto](piloto-curricular.md) | Precisa de conexão para avançar. Cada resposta confirmada fica no servidor. Ao falhar um envio, a aba conserva até um comando pendente por tentativa, com armazenamento cifrado na sessão da aba quando disponível e reenvio ao reconectar. A versão da tentativa protege contra atualizações concorrentes. |

## Conta, confirmação e recuperação

A interface de saída avisa sobre partidas pendentes do Contra o Tempo e de Vida Matemática. Após confirmar a saída, revoga a sessão, apaga os dados locais desses jogos e limpa os caches correspondentes. Conclusões gravadas e XP oficial permanecem no banco. Para pendências da prova, siga o [fluxo de pausa e entrega](../planejamento/fluencia-bimestral/11-piloto-aluno-e-avaliacao.md#06--aplicação-e-reposição).

O worker de Vida Matemática pode guardar o HTML da rota autenticada. Em equipamento compartilhado, use a saída da aplicação antes de trocar de conta e valide a limpeza local no aparelho. Se o navegador apagar o armazenamento, o servidor só consegue recuperar o que recebeu e confirmou. Na avaliação, manter a aba aberta até o aceite e conferir o prazo. O piloto local cria uma chave de fila por execução, então reiniciá-lo pode impedir a recuperação de um envio pendente.

## Verificação por aparelho

Preparar o jogo online, interromper a conexão, reabrir ou retomar quando previsto, concluir e confirmar um único envio após reconectar. Conferir sessão expirada, troca de conta, reenvio, espaço insuficiente e disputa entre dois dispositivos. Na avaliação, verificar pausa, retomada, prazo e concorrência entre abas. O ensaio local usa dados fictícios. A validação de instalação, acessibilidade e compartilhamento de aparelhos depende dos navegadores e equipamentos da rede.
