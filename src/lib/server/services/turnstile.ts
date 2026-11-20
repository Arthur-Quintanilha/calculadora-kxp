import { TURNSTILE_SECRET_KEY } from '$app/env/private';

/** RNF06: valida o token do Cloudflare Turnstile antes de chamar a LLM. */
export async function verificarTurnstile(token: string | undefined, ip?: string): Promise<boolean> {
	if (!TURNSTILE_SECRET_KEY) return true; // desligado em desenvolvimento
	if (!token) return false;

	const corpo = new FormData();
	corpo.append('secret', TURNSTILE_SECRET_KEY);
	corpo.append('response', token);
	if (ip) corpo.append('remoteip', ip);

	const resposta = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
		method: 'POST',
		body: corpo,
		signal: AbortSignal.timeout(5_000)
	});
	const dados = (await resposta.json()) as { success?: boolean };
	return dados.success === true;
}
