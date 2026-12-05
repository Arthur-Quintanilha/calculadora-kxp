import { defineEnvVars } from '@sveltejs/kit/env';

const opcional = (value: string | undefined) => (value ? value : undefined);

export const variables = defineEnvVars({
	DATABASE_URL: { description: 'String de conexão do PostgreSQL.' },
	ORIGIN: {
		description: 'Origem (URL base) da aplicação, ex.: `http://localhost:5173`.'
	},
	BETTER_AUTH_SECRET: {
		description: 'Segredo usado para assinar as sessões. Em produção, 32+ caracteres aleatórios.'
	},
	LLM_API_KEY: {
		description:
			'Chave da API da OpenRouter (RF02). Sem ela, o site usa apenas o modo manual (RF04).',
		schema: opcional
	},
	LLM_MODEL: {
		description:
			'Modelo da OpenRouter usado na interpretação. Padrão: deepseek/deepseek-v4.1-flash-1017.',
		schema: opcional
	},
	TURNSTILE_SECRET_KEY: {
		description:
			'Chave secreta do Cloudflare Turnstile (RNF06). Vazia = verificação desligada em dev.',
		schema: opcional
	},
	PUBLIC_TURNSTILE_SITE_KEY: {
		description: 'Chave pública do widget do Turnstile.',
		public: true,
		schema: opcional
	},
	RESEND_API_KEY: {
		description:
			'Chave da Resend para o e-mail de redefinição de senha. Sem ela, o link só aparece no log do servidor.',
		schema: opcional
	}
});
