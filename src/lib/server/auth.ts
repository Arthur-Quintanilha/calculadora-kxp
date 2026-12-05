import { ORIGIN, BETTER_AUTH_SECRET, RESEND_API_KEY } from '$app/env/private';
import { betterAuth } from 'better-auth/minimal';
import { APIError } from 'better-auth/api';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import { db } from '#lib/server/db/index.ts';

/** Sem domínio verificado, a Resend só entrega a partir de onboarding@resend.dev. */
const REMETENTE = 'Calculadora KXP <onboarding@resend.dev>';

async function enviarLinkDeRedefinicao(email: string, url: string) {
	if (!RESEND_API_KEY) {
		console.info(`Redefinição de senha para ${email}: ${url}`);
		return;
	}

	const resposta = await fetch('https://api.resend.com/emails', {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${RESEND_API_KEY}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			from: REMETENTE,
			to: [email],
			subject: 'Redefinir senha da calculadora',
			text: `Para escolher uma nova senha, abra este link. Ele vale por 1 hora.\n\n${url}\n`
		})
	});

	if (!resposta.ok) {
		console.error('Resend recusou o e-mail de redefinição', await resposta.text());
		throw new APIError('INTERNAL_SERVER_ERROR', {
			message: 'Não foi possível enviar o e-mail. Tente de novo.'
		});
	}
}

/**
 * Autenticação dos administradores (RF09, RNF04).
 * O cadastro público fica desligado: admins são criados pelo seed ou por outro admin.
 */
export const auth = betterAuth({
	baseURL: ORIGIN,
	secret: BETTER_AUTH_SECRET,
	database: drizzleAdapter(db, { provider: 'pg' }),
	emailAndPassword: {
		enabled: true,
		disableSignUp: true,
		resetPasswordTokenExpiresIn: 60 * 60,
		sendResetPassword: async ({ user, url }) => {
			await enviarLinkDeRedefinicao(user.email, url);
		}
	},
	session: { expiresIn: 60 * 60 * 8 }, // 8 h
	plugins: [
		sveltekitCookies(getRequestEvent) // deve ser o último plugin
	]
});
