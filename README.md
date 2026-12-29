# Fluência Matemática

Plataforma web de prática de matemática para escolas municipais. Alunos jogam, acompanham o progresso e consultam o ranking da turma. Professores publicam atividades, corrigem respostas e consultam diagnósticos. A coordenação gerencia usuários e turmas e exporta indicadores da própria escola.

A aplicação oferece Contra o Tempo, Tabuada Flash, Vida Matemática e Roleta Matemática. O piloto curricular local cobre o 2º e o 5º ano nos quatro bimestres, com trilhas, avaliações e diagnóstico experimental pelo Algoritmo de Análise de Fluência Matemática (2AFM).

## Executar a aplicação

Use Node.js 22, conforme [package.json](package.json). Copie `.env.example` para `.env` e preencha `DATABASE_URL`, `DIRECT_URL` e `JWT_SECRET`. Confira se as duas URLs apontam para o mesmo banco de desenvolvimento. O comando de migração grava no banco indicado por `DIRECT_URL`.

```bash
npm ci
npm run db:generate
npm run db:migrate
npm run dev
```

Acesse [o login local](http://localhost:3000/login). Para criar uma escola e suas contas, siga [autenticação e provisionamento](docs/tecnico/autenticacao-e-provisionamento.md).

## Executar o piloto curricular local

Em Linux com Node.js 22, Bash, OpenSSL e ferramentas do PostgreSQL instalados, execute `npm ci` e `npm run pilot:local`. Informe uma senha descartável para as contas fictícias e abra [o login do piloto](http://127.0.0.1:3102/login). O inicializador configura um banco local isolado. Consulte [o guia técnico do piloto](docs/tecnico/piloto-curricular.md) e [o roteiro integrado](docs/planejamento/fluencia-bimestral/12-diagnostico-e-ensaio.md).

## Pontos de entrada

| Rota | Uso |
| --- | --- |
| `/login` | Email ou código de aluno. Contas novas passam pela troca obrigatória de senha. |
| `/aluno` | Progresso, vitrine, atividades, ranking da turma e editor de avatar. |
| `/professor` | Dashboard, atividades, banco de questões, turmas e diagnóstico da Roleta. |
| `/coordenacao` | Indicadores, relatórios, alertas, usuários e turmas da escola. |
| `/sec/` | Portal público de demonstração com nove escolas fictícias e exportações. |
| `/rede-piloto` | Relatórios agregados das escolas concedidas à conta da Secretaria no piloto local. |
| `/admin` | Página de chegada para o papel de administrador. |

Consulte [o índice da documentação](docs/README.md) para regras, arquitetura, contratos e verificação.
