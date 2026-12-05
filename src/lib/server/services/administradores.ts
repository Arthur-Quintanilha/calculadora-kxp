import { randomUUID } from 'node:crypto';
import { asc, eq } from 'drizzle-orm';
import { hashPassword } from 'better-auth/crypto';
import { db } from '#lib/server/db/index.ts';
import { account, user } from '#lib/server/db/schema.ts';

export class AdministradorError extends Error {}

export async function listarAdministradores() {
	const pessoas = await db
		.select({
			id: user.id,
			nome: user.name,
			email: user.email,
			criadoEm: user.createdAt
		})
		.from(user)
		.orderBy(asc(user.name), asc(user.email));

	return pessoas.map((pessoa) => ({
		...pessoa,
		criadoEm: pessoa.criadoEm.toISOString()
	}));
}

/** Cria um acesso de administrador. O cadastro público continua desligado. */
export async function cadastrarAdministrador(entrada: {
	nome: string;
	email: string;
	senha: string;
}) {
	const email = entrada.email.toLowerCase();
	const existente = await db.query.user.findFirst({ where: eq(user.email, email) });
	if (existente) throw new AdministradorError('Já existe um acesso com esse e-mail.');

	const id = randomUUID();
	const agora = new Date();
	await db.insert(user).values({
		id,
		name: entrada.nome,
		email,
		emailVerified: true,
		createdAt: agora,
		updatedAt: agora
	});
	await db.insert(account).values({
		id: randomUUID(),
		accountId: id,
		providerId: 'credential',
		userId: id,
		password: await hashPassword(entrada.senha),
		createdAt: agora,
		updatedAt: agora
	});
}
