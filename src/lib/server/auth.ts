import { ORIGIN, BETTER_AUTH_SECRET } from '$app/env/private';
import { betterAuth } from 'better-auth/minimal';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import { db } from '#lib/server/db/index.ts';

/**
 * Autenticação dos administradores (RF09, RNF04).
 * O cadastro público fica desligado: admins são criados pelo seed ou por outro admin.
 */
export const auth = betterAuth({
	baseURL: ORIGIN,
	secret: BETTER_AUTH_SECRET,
	database: drizzleAdapter(db, { provider: 'pg' }),
	emailAndPassword: { enabled: true, disableSignUp: true },
	session: { expiresIn: 60 * 60 * 8 }, // 8 h
	plugins: [
		sveltekitCookies(getRequestEvent) // deve ser o último plugin
	]
});
