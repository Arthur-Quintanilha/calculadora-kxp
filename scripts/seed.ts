/**
 * Popula o banco com o catálogo inicial, a regra de preço v1 e um administrador.
 * Valores de EXEMPLO (os mesmos do protótipo): a KXP deve revisar antes de usar em produção.
 *
 *   npm run db:seed
 */
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { hashPassword } from 'better-auth/crypto';
import * as schema from '../src/lib/server/db/schema.ts';
import { funcionalidadesIniciais, tiposIniciais } from './catalogo-inicial.ts';

const { DATABASE_URL, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } = process.env;
if (!DATABASE_URL) throw new Error('DATABASE_URL não definida (.env)');

const client = postgres(DATABASE_URL, { max: 1 });
const db = drizzle(client, { schema });

async function main() {
	await db.insert(schema.tiposProjeto).values(tiposIniciais).onConflictDoNothing();
	await db.insert(schema.funcionalidades).values(funcionalidadesIniciais).onConflictDoNothing();
	await db
		.insert(schema.regrasPreco)
		.values({
			versao: 1,
			valorHoraCentavos: 150_00,
			margemPercentual: 15,
			capacidadeSemanalHoras: 40,
			multBaixaPct: 100,
			multMediaPct: 115,
			multAltaPct: 130,
			vigenteDesde: new Date()
		})
		.onConflictDoNothing();

	if (SEED_ADMIN_EMAIL && SEED_ADMIN_PASSWORD) {
		const existente = await db.query.user.findFirst({
			where: eq(schema.user.email, SEED_ADMIN_EMAIL)
		});
		if (!existente) {
			const id = randomUUID();
			const agora = new Date();
			await db.insert(schema.user).values({
				id,
				name: 'Time comercial',
				email: SEED_ADMIN_EMAIL,
				emailVerified: true,
				createdAt: agora,
				updatedAt: agora
			});
			await db.insert(schema.account).values({
				id: randomUUID(),
				accountId: id,
				providerId: 'credential',
				userId: id,
				password: await hashPassword(SEED_ADMIN_PASSWORD),
				createdAt: agora,
				updatedAt: agora
			});
			console.log(`Admin criado: ${SEED_ADMIN_EMAIL}`);
		}
	}
	console.log('Seed concluído.');
}

main()
	.catch((erro) => {
		console.error(erro);
		process.exitCode = 1;
	})
	.finally(() => client.end());
