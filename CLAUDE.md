# CLAUDE.md

Calculadora KXP — SvelteKit 3 + Svelte 5 (runes) + TypeScript, PostgreSQL com Drizzle, Better Auth, Tailwind 4.
Projeto acadêmico (CSI606/UFOP) usando a KXP Tech como empresa real. Leia o README para setup e estrutura.

## Regras do domínio

- O preço vem SEMPRE de `src/lib/server/services/pricing.ts` com a regra vigente do banco. A LLM nunca define valores (RN01).
- A LLM só pode devolver ids do catálogo ativo; o resto vira “Outro”, que força complexidade alta (RN02, RN04).
- Dinheiro em centavos (integer) e multiplicadores em percentual (115 = ×1,15).
- Simulações guardam a versão da regra usada; publicar regra nova nunca altera simulações antigas (RN06).
- Toda entrada do usuário é validada no servidor com Zod (`src/lib/server/validators`).

## Convenções

- Lógica de negócio em `src/lib/server/services`, não dentro de `+page.server.ts`; as rotas só validam, chamam serviços e respondem.
- Textos da interface em português do Brasil, sempre com acentos corretos.
- Visual segue o site da KXP: tokens `kxp-*` em `src/routes/layout.css`, títulos em Oxanium maiúsculo, corpo em Ubuntu.
- Antes de concluir: `npm run check`, `npm test` e `npm run lint`.
