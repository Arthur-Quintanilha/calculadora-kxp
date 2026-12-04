import { sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { regrasPreco } from '#lib/server/db/schema.ts';
import { buscarRegraVigente } from './catalogo';
import { criarRegra, listarRegras, publicarRegra } from './regras-admin';

const url = process.env.TEST_DATABASE_URL;

vi.mock('#lib/server/db/index.ts', async () => {
	const { drizzle } = await import('drizzle-orm/postgres-js');
	const { default: postgres } = await import('postgres');
	const url = process.env.TEST_DATABASE_URL;
	return { db: url ? drizzle(postgres(url, { max: 1 })) : undefined };
});

describe.skipIf(!url)('publicação no PostgreSQL (TEST_DATABASE_URL)', () => {
	beforeAll(async () => {
		// A tabela temporária replica o schema real e fica isolada nesta conexão.
		await db.execute(sql`create temp table regras_preco (like public.regras_preco including all)`);
		await db.execute(sql`create temp sequence regras_preco_teste_id`);
		await db.execute(
			sql`alter table regras_preco alter column id set default nextval('regras_preco_teste_id')`
		);
	});

	afterAll(async () => {
		await db.$client.end();
	});

	it('muda a regra vigente só ao publicar e preserva a versão anterior', async () => {
		const dados = {
			valorHoraCentavos: 15_000,
			margemPercentual: 15,
			capacidadeSemanalHoras: 40,
			multBaixaPct: 100,
			multMediaPct: 115,
			multAltaPct: 130
		};
		const [anterior] = await db
			.insert(regrasPreco)
			.values({
				...dados,
				versao: 1,
				vigenteDesde: new Date('2026-01-01T12:00:00Z')
			})
			.returning();
		const anteriorAoRascunho = await criarRegra(dados);
		const rascunho = await criarRegra({ ...dados, valorHoraCentavos: 18_050 });

		expect(await buscarRegraVigente()).toEqual(anterior);
		await publicarRegra(rascunho.id, 'admin-teste');

		expect(await buscarRegraVigente()).toMatchObject({
			id: rascunho.id,
			versao: 3,
			valorHoraCentavos: 18_050,
			publicadaPor: 'admin-teste'
		});
		await expect(publicarRegra(rascunho.id, 'admin-teste')).rejects.toThrow('já foi publicada');
		await expect(publicarRegra(anteriorAoRascunho.id, 'admin-teste')).rejects.toThrow('mais nova');
		expect(await listarRegras()).toEqual([
			expect.objectContaining({ id: rascunho.id, vigenteDesde: expect.any(Date) }),
			anteriorAoRascunho,
			anterior
		]);
	});
});
