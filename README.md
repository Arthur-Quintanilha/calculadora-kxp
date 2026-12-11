# Calculadora KXP

Calculadora de custos de software da KXP Tech, projeto da disciplina CSI606 (Sistemas Web I, UFOP).
O visitante descreve o projeto em texto livre, uma LLM traduz a descrição em itens do catálogo e as
regras de preço do banco calculam uma faixa de custo e prazo. Cada simulação vira um lead para o
time comercial, que gerencia catálogo, preços e leads no painel administrativo.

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
npm run dev                   # http://localhost:5173
```

Painel: `http://localhost:5173/admin` (e-mail e senha de `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`).

A interpretação da descrição usa a [OpenRouter](https://openrouter.ai) com o modelo `deepseek/deepseek-v4.1-flash-1017` (troque em `LLM_MODEL`). Crie a chave em https://openrouter.ai/keys e coloque em `LLM_API_KEY`. Sem chave, ou se a API falhar ou passar de 15 s, a calculadora cai no modo manual (RF04). Sem `TURNSTILE_SECRET_KEY`, a
verificação anti-bot fica desligada em desenvolvimento.

## Scripts

| Script                               | O que faz                                  |
| ------------------------------------ | ------------------------------------------ |
| `npm run dev`                        | Servidor de desenvolvimento                |
| `npm run check`                      | Checagem de tipos (svelte-check)           |
| `npm run lint` / `npm run format`    | Prettier + ESLint                          |
| `npm test`                           | Testes unitários (Vitest)                  |
| `npm run db:start` / `db:stop`       | Sobe / derruba o PostgreSQL                |
| `npm run db:push`                    | Aplica o schema no banco (desenvolvimento) |
| `npm run db:generate` / `db:migrate` | Gera / aplica migrations                   |
| `npm run db:seed`                    | Dados iniciais                             |
| `npm run db:studio`                  | Drizzle Studio                             |

## Estrutura

```
src/
  env.ts                         variáveis de ambiente validadas
  hooks.server.ts                sessão do Better Auth em locals
  lib/server/
    auth.ts                      Better Auth (cadastro público desligado)
    db/schema.ts                 tabelas: tipos_projeto, funcionalidades, regras_preco,
                                 simulacoes, simulacao_itens, leads (+ tabelas de auth)
    services/pricing.ts          motor de preço (função pura, RN01–RN07, RN15) + testes
    services/interpretacao.ts    chamada à OpenRouter, saída estruturada e sanitização (RF02, RN02)
    services/turnstile.ts        verificação anti-bot (RNF06)
    services/limite-uso.ts       limite de 5 interpretações por IP/hora (RN11)
    validators/simulacao.ts      schemas Zod (RN10, RN13)
  routes/
    +page.svelte                 1. descrição do projeto (chama a LLM; sem LLM vai ao modo manual)
    simular/revisao              2. revisão dos itens sugeridos pela LLM
    simular/manual               2. modo manual (fallback)
    simular/[id]                 3. resultado + pedido de orçamento (lead)
    simular/[id]/obrigado        confirmação
    admin/login                  login do painel
    admin/(painel)/*             leads, catálogo, regras de preço, relatórios (protegido)
scripts/seed.ts                  dados iniciais
```

As referências RFxx, RNFxx e RNxx são do documento de requisitos da Etapa 3.
