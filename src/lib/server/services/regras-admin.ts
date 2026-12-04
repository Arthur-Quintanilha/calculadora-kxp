import { desc, eq, isNotNull, sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { regrasPreco } from '#lib/server/db/schema.ts';
import type { RegraPrecoInput } from '#lib/server/validators/regras.ts';

export class RegrasAdminError extends Error {}

export const listarRegras = () => db.select().from(regrasPreco).orderBy(desc(regrasPreco.versao));

export function criarRegra(dados: RegraPrecoInput) {
	return db.transaction(async (tx) => {
		// Serializa as criações para evitar que dois rascunhos recebam o mesmo número.
		await tx.execute(sql`lock table ${regrasPreco} in share row exclusive mode`);
		const [ultima] = await tx
			.select({ versao: regrasPreco.versao })
			.from(regrasPreco)
			.orderBy(desc(regrasPreco.versao))
			.limit(1);
		const [regra] = await tx
			.insert(regrasPreco)
			.values({ ...dados, versao: (ultima?.versao ?? 0) + 1 })
			.returning();
		return regra;
	});
}

export function publicarRegra(id: number, usuarioId: string) {
	return db.transaction(async (tx) => {
		// Serializa publicações para validar a ordem contra a versão vigente no momento.
		await tx.execute(sql`lock table ${regrasPreco} in share row exclusive mode`);
		const [rascunho] = await tx.select().from(regrasPreco).where(eq(regrasPreco.id, id));
		if (!rascunho) throw new RegrasAdminError('Versão não encontrada.');
		if (rascunho.vigenteDesde) throw new RegrasAdminError('Essa versão já foi publicada.');

		const [vigente] = await tx
			.select({ versao: regrasPreco.versao })
			.from(regrasPreco)
			.where(isNotNull(regrasPreco.vigenteDesde))
			.orderBy(desc(regrasPreco.versao))
			.limit(1);
		if (vigente && rascunho.versao <= vigente.versao) {
			throw new RegrasAdminError('Só é possível publicar uma versão mais nova que a vigente.');
		}

		await tx
			.update(regrasPreco)
			.set({ vigenteDesde: new Date(), publicadaPor: usuarioId })
			.where(eq(regrasPreco.id, id));
	});
}
