# Arquitetura, operação e segurança

## Componentes da aplicação

| Local | Responsabilidade |
| --- | --- |
| [src/app](../../src/app) | Páginas e layouts do Next.js App Router, manifesto e Route Handlers em `api/`. Os grupos `(auth)` e `(game)` organizam arquivos e ficam fora da URL. |
| [src/components](../../src/components) | Interfaces por papel, jogos, relatórios e componentes da identidade municipal. |
| [src/lib](../../src/lib) | Regras dos jogos, sessão, autorização, consultas, correção, agregação e exportação. |
| [prisma](../../prisma) | Schema PostgreSQL e migrações, incluindo o piloto. |
| [public](../../public) | Ícones do manifesto, mídia e service workers do Contra o Tempo e de Vida Matemática. |

O [package.json](../../package.json) define Node.js 22, Next.js 16.4.6, React 19.3.0 e Prisma 7. A [configuração do Next.js](../../next.config.ts) ativa Cache Components e prefetch parcial. Os comandos de desenvolvimento e build usam Webpack. A aplicação usa Prisma com adapter Neon no ambiente comum. O [piloto local](piloto-curricular.md) usa PostgreSQL com PrismaPg e socket Unix privado.

## Controle de acesso e dados

- O [proxy](../../src/proxy.ts) faz o redirecionamento inicial por sessão, papel e estado de primeiro acesso. Os layouts e serviços protegidos consultam a sessão e a conta no banco. Cada API aplica as verificações do recurso, como escola, autoria, turma ou concessão no piloto.
- As [rotas de autenticação](autenticacao-e-provisionamento.md) usam JWT de acesso, refresh rotativo, bcrypt e cookies `HttpOnly`. Mutações das APIs autenticadas verificam origem e validam entradas. As respostas privadas das APIs usam `no-store`.
- `AuditEvent` registra ações previstas no código, como gestão de cadastros, redefinição de senha e consultas, exportações e decisões do piloto. A correção manual também mantém revisor e horário na resposta.
- O acesso à área pública `/secretaria` é livre, com redirecionamento de `/sec/`. O painel usa dados fictícios. O [editor de avaliações](../produto/avaliacoes-da-secretaria.md) usa perfil demonstrativo e guarda suas alterações no navegador. A Secretaria com acesso a dados do piloto usa `/rede-piloto` e concessões por escola.
- O gabarito dos jogos com correção imediata pode estar disponível no cliente. Em Contra o Tempo, ele integra o pacote offline. A avaliação do piloto entrega um item por vez ao aluno e mantém a correção oficial no servidor.

## PWA e armazenamento local

O [manifesto](../../src/app/manifest.ts) define ícones, modo `standalone` e abertura em `/aluno`. Cada experiência tem seu próprio contrato de armazenamento e envio. Consulte [a matriz offline](offline-e-sincronizacao.md) antes de testar instalação ou retomar atividade em aparelhos compartilhados.

## Publicação e validação

[vercel.json](../../vercel.json) identifica o framework para hospedagem. Separar as credenciais de desenvolvimento e produção. O build gera o cliente Prisma. Aplicar as migrações é uma operação própria, com `DIRECT_URL` para o banco de destino. O piloto local é desabilitado em produção e na Vercel.

Em uma cópia de desenvolvimento, `npm run lint`, `npm run build` e o comando abaixo verificam o código. O build também executa a checagem de tipos. O ensaio de migração, dados fictícios, restauração e reprodução usa `npm run pilot:verify` no ambiente descrito no [guia do piloto](piloto-curricular.md).

```bash
node --import tsx --test src/lib/*.test.ts src/lib/pilot/*.test.ts
```

Para validar um ambiente publicado, conferir o status das migrações, o login por papel, as exportações, o isolamento entre escolas e turmas e o funcionamento offline nos aparelhos previstos. Para uso com alunos identificados, as regras de acesso, retenção e operação do piloto dependem de homologação.
