# Calculadora KXP

**Links úteis**

- [Relatórios UX](docs/)
- [Vídeo de apresentação](https://youtu.be/ilJgGA3cXEw)
- [Projeto publicado](https://calculadora-kxp-75993231318.southamerica-east1.run.app/)

Calculadora de custos de software da KXP Tech, projeto da disciplina CSI606 (Sistemas Web I, UFOP).
O visitante descreve o projeto em texto livre. Uma LLM traduz a descrição em itens do catálogo, e as
regras de preço do banco calculam uma faixa de custo e um prazo. Toda simulação fica registrada. O
contato só vira lead quando a pessoa pede o orçamento. No painel, o time comercial consulta essas
simulações, atualiza a situação do lead e gerencia catálogo, preços e relatórios.

**Dupla:** Arthur Quintanilha Duarte e Adryan Martins Batista Dos Santos

## Stack

- SvelteKit 3 + Svelte 5 + TypeScript (front-end e rotas de servidor no mesmo projeto)
- PostgreSQL + Drizzle ORM
- Better Auth (login dos administradores)
- Tailwind CSS 4 com os tokens do site da KXP (cores `kxp-*`, Oxanium e Ubuntu)
- OpenRouter (LLM, DeepSeek V4.1 Flash)
- Zod (validação), Vitest (testes), ESLint + Prettier
- Resend (envio de emails)

## Pré-requisitos

- Node.js 22+
- **npm 11+** (`npm install -g npm@latest`) — o npm 10 falha na instalação com o erro `Cannot read properties of null (reading 'edgesOut')`
- Docker Desktop (para o PostgreSQL local)

## Como rodar

```bash
npm install
cp .env.example .env          # no Windows: copy .env.example .env
# preencha BETTER_AUTH_SECRET com 32+ caracteres aleatórios
npm run db:start              # sobe o PostgreSQL no Docker
npm run db:push               # cria as tabelas
npm run db:seed               # catálogo, regra de preço v1 e admin inicial
npm run db:seed:demo          # opcional: simulações de exemplo para o painel e os relatórios
npm run dev                   # http://localhost:5173
```

Calculadora: `http://localhost:5173`.

Painel: `http://localhost:5173/admin` (e-mail e senha de `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`).

A interpretação da descrição usa a [OpenRouter](https://openrouter.ai) com o modelo `deepseek/deepseek-v4.1-flash-1017` (troque em `LLM_MODEL`). Crie a chave em https://openrouter.ai/keys e coloque em `LLM_API_KEY`. Sem chave, ou se a API falhar ou passar de 15 s, a calculadora abre o modo manual. Sem `TURNSTILE_SECRET_KEY`, a verificação anti-bot fica desligada em desenvolvimento. Sem `RESEND_API_KEY`, o link de redefinição de senha só aparece no log do servidor.

`npm run db:seed:demo` pode ser executado de novo: ele apaga só as simulações de demonstração e as recria.

## Scripts

| Script                               | O que faz                                              |
| ------------------------------------ | ------------------------------------------------------ |
| `npm run dev`                        | Servidor de desenvolvimento                            |
| `npm run check`                      | Checagem de tipos (svelte-check)                       |
| `npm run lint` / `npm run format`    | Prettier + ESLint                                      |
| `npm test`                           | Testes unitários (Vitest)                              |
| `npm run db:start` / `db:stop`       | Sobe / derruba o PostgreSQL                            |
| `npm run db:push`                    | Aplica o schema no banco (desenvolvimento)             |
| `npm run db:generate` / `db:migrate` | Gera / aplica migrations                               |
| `npm run db:seed`                    | Catálogo, regra de preço v1 e administrador            |
| `npm run db:seed:demo`               | Simulações de exemplo para o painel e os relatórios    |
| `npm run db:studio`                  | Drizzle Studio                                         |

## Estrutura

```
docs/etapa-6-avaliacao-ux.md     relatório da avaliação de UX (Etapa 6)
docs/etapa-6-avaliacao-ux.pdf    o mesmo relatório, para entrega
src/
  routes/
    +page.svelte                 1. descrição do projeto
    simular/revisao              2. revisão dos itens sugeridos pela LLM
    simular/manual               2. escolha manual (também quando a LLM não responde)
    simular/[id]                 3. faixa de custo, prazo e pedido de orçamento
    simular/[id]/obrigado        confirmação do pedido
    admin/login                  login do painel
    admin/(painel)/leads         consulta, pesquisa e detalhe da simulação
    admin/(painel)/catalogo      tipos de projeto e funcionalidades
    admin/(painel)/regras        regras de preço versionadas
    admin/(painel)/relatorios    volume, tipos, funcionalidades e taxa de contato
    admin/(painel)/administradores  contas do painel
    admin/(painel)/perfil        nome, e-mail e senha da conta logada
  lib/server/services/pricing.ts cálculo da faixa e do prazo, a partir da regra do banco
scripts/seed.ts                  catálogo, regra v1 e administrador
scripts/seed-demonstracao.ts     simulações de exemplo
```
