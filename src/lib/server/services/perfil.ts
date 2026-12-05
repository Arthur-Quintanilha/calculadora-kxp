import { eq } from 'drizzle-orm';
import { APIError } from 'better-auth/api';
import { ORIGIN } from '$app/env/private';
import { auth } from '#lib/server/auth.ts';
import { db } from '#lib/server/db/index.ts';
import { user } from '#lib/server/db/schema.ts';

export class PerfilError extends Error {}

/** Atualiza nome e e-mail do administrador logado. A senha fica em outro fluxo. */
export async function atualizarDados(userId: string, nome: string, email: string) {
	const novoEmail = email.toLowerCase();
	const outro = await db.query.user.findFirst({ where: eq(user.email, novoEmail) });
	if (outro && outro.id !== userId) throw new PerfilError('Já existe um acesso com esse e-mail.');

	try {
		await db
			.update(user)
			.set({ name: nome, email: novoEmail, emailVerified: true })
			.where(eq(user.id, userId));
	} catch (erro) {
		if (codigoUnico(erro)) throw new PerfilError('Já existe um acesso com esse e-mail.');
		throw erro;
	}
}

function codigoUnico(erro: unknown): boolean {
	return (
		typeof erro === 'object' &&
		erro !== null &&
		'code' in erro &&
		(erro as { code?: string }).code === '23505'
	);
}

/** Envia o link de redefinição para o e-mail informado. O link vale por 1 hora. */
export async function pedirRedefinicao(email: string) {
	try {
		await auth.api.requestPasswordReset({
			body: { email, redirectTo: `${ORIGIN}/admin/redefinir` },
			headers: new Headers({ origin: ORIGIN })
		});
	} catch (erro) {
		if (erro instanceof APIError) {
			throw new PerfilError(erro.message || 'Não foi possível gerar o link. Tente de novo.');
		}
		throw erro;
	}
}

export async function alterarSenha(headers: Headers, senhaAtual: string, senhaNova: string) {
	try {
		await auth.api.changePassword({
			body: { currentPassword: senhaAtual, newPassword: senhaNova, revokeOtherSessions: false },
			headers
		});
	} catch (erro) {
		if (erro instanceof APIError && erro.body?.code === 'INVALID_PASSWORD') {
			throw new PerfilError('A senha atual não confere.');
		}
		if (erro instanceof APIError) throw new PerfilError('Não foi possível alterar a senha.');
		throw erro;
	}
}
