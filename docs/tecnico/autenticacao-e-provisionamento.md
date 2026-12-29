# Autenticação e provisionamento

## Contas e sessão

- `ADMIN` pode existir sem escola e tem página de chegada em `/admin`. `COORDINATOR` e `TEACHER` entram com email e pertencem a uma escola. `STUDENT` entra com código único `ITA<ano>.<quatro dígitos>`, pertence a uma escola e pode estar sem turma.
- `SECRETARIAT` é provisionado pela carga do [piloto local](piloto-curricular.md). A leitura da rede depende de concessão por escola em `PilotGrant`.
- A senha é armazenada com bcrypt. Contas provisionadas pelo terminal exigem troca no primeiro acesso. A troca revoga as sessões e exige novo login.
- A sessão usa JWT de acesso com duas horas e refresh token rotativo com hash no banco. A sessão de refresh expira sete dias após o login. Os cookies são `HttpOnly` e `SameSite=Lax` e usam `Secure` em produção. Logout revoga a sessão e limpa os cookies.
- Cinco falhas por identificador dentro de uma janela de 15 minutos bloqueiam novas tentativas até o fim da janela. O login bem-sucedido limpa o contador.
- O [proxy](../../src/proxy.ts) redireciona por papel e estado de primeiro acesso. As páginas e APIs protegidas também confirmam conta e sessão no servidor, e as APIs de autenticação verificam a origem.

## Provisionar no ambiente comum

1. Use Node.js 22. Copie [o exemplo de configuração](../../.env.example) para `.env`. Preencha `DATABASE_URL` com a conexão da aplicação, `DIRECT_URL` com a conexão direta ao mesmo banco e `JWT_SECRET` com pelo menos 32 caracteres aleatórios.
2. Execute `npm ci`, `npm run db:generate` e `npm run db:migrate` após conferir o banco de destino.
3. Execute `npm run create-school`. O comando pede nome, endereço e INEP e imprime o UUID da escola.
4. Execute `npm run create-user -- coordinator`, `npm run create-user -- teacher`, `npm run create-user -- student` ou `npm run create-user -- admin`. Informe o UUID da escola para os três papéis escolares. A coordenação vincula professores e alunos às turmas pela interface.
5. Entre em `/login`. As contas escolares criadas pela CLI recebem uma senha inicial padrão de troca obrigatória. A senha inicial do administrador é informada no terminal e precisa ter ao menos dez caracteres.

A coordenação pode redefinir senhas de contas autorizadas da escola. O professor pode redefinir a de aluno ativo em turma atribuída. A redefinição restaura a senha inicial, exige troca e revoga as sessões. Consulte [papéis e regras de negócio](../produto/regras-de-negocio.md).
