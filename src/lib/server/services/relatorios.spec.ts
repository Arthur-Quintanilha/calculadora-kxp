import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { db } from '#lib/server/db/index.ts';
import { buscarRelatorio, completarStatus, montarResumo } from './relatorios';

describe('resumo do relatório', () => {
	it('calcula taxa de contato e ticket médio, e zera quando não há simulação', () => {
		expect(
			montarResumo({
				simulacoes: 4,
				comContato: 1,
				somaCentroCentavos: 40_000_00,
				ganhos: 1,
				valorGanhoCentavos: 12_000_00
			})
		).toEqual({
			simulacoes: 4,
			comContato: 1,
			taxaContatoPct: 25,
			ticketMedioCentavos: 10_000_00,
			ganhos: 1,
			valorGanhoCentavos: 12_000_00
		});

		expect(
			montarResumo({
				simulacoes: 0,
				comContato: 0,
				somaCentroCentavos: 0,
				ganhos: 0,
				valorGanhoCentavos: 0
			}).taxaContatoPct
		).toBe(0);
	});

	it('mostra os cinco status mesmo quando o período não tem lead', () => {
		expect(completarStatus([])).toEqual([
			{ status: 'novo', total: 0, valorCentavos: 0 },
			{ status: 'em_contato', total: 0, valorCentavos: 0 },
			{ status: 'proposta_enviada', total: 0, valorCentavos: 0 },
			{ status: 'ganho', total: 0, valorCentavos: 0 },
			{ status: 'perdido', total: 0, valorCentavos: 0 }
		]);
	});
});

vi.mock('#lib/server/db/index.ts', async () => {
	const { drizzle } = await import('drizzle-orm/postgres-js');
	const { default: postgres } = await import('postgres');
	const url = process.env.TEST_DATABASE_URL;
	return { db: url ? drizzle(postgres(url, { max: 1 })) : undefined };
});

describe.skipIf(!process.env.TEST_DATABASE_URL)('relatórios no PostgreSQL', () => {
	beforeAll(async () => {
		for (const nome of [
			'simulacoes',
			'leads',
			'simulacao_itens',
			'funcionalidades',
			'tipos_projeto'
		]) {
			const tabela = sql.identifier(nome);
			await db.execute(sql`create temp table ${tabela} (like public.${tabela})`);
		}

		await db.execute(sql`insert into tipos_projeto
			(id, nome, descricao_llm, custo_base_centavos, ativo, criado_em)
			values (1, 'Site', 'Site', 0, false, now())`);
		await db.execute(sql`insert into funcionalidades
			(id, nome, descricao_llm, horas_estimadas, eh_outro, ativo, criado_em)
			values (1, 'Login', 'Login', 2, false, false, now())`);
		await db.execute(sql`insert into simulacoes
			(id, tipo_projeto_id, regra_preco_id, origem, complexidade, preliminar, horas_totais,
			custo_min_centavos, custo_max_centavos, prazo_min_semanas, prazo_max_semanas, criado_em)
			values
			('00000000-0000-4000-8000-000000000001', 1, 1, 'manual', 'baixa', false, 2, 0, 0, 1, 1, '2026-10-23 02:59:59'),
			('00000000-0000-4000-8000-000000000002', 1, 1, 'manual', 'media', false, 2, 0, 0, 1, 1, '2026-10-23 03:00:00'),
			('00000000-0000-4000-8000-000000000003', 1, 1, 'manual', 'alta', false, 2, 0, 0, 1, 1, '2026-11-16 02:30:00')`);
		await db.execute(sql`insert into simulacao_itens
			(simulacao_id, funcionalidade_id, horas, sugerida_pela_llm)
			select id, 1, 2, false from simulacoes`);
		await db.execute(sql`insert into leads
			(id, simulacao_id, nome, email, status, criado_em, atualizado_em)
			values ('00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000001',
			'Teste', 'teste@example.com', 'novo', '2026-11-16 03:00:00', '2026-11-16 03:00:00')`);
	});

	afterAll(async () => {
		await db.$client.end();
	});

	it('filtra por data de Brasília e conta leads pela semana do contato', async () => {
		const agora = new Date('2026-11-21T12:00:00Z');
		const relatorio = await buscarRelatorio('30-dias', agora);

		expect(relatorio.semanas).toEqual([
			{ inicio: '2026-10-19', simulacoes: 1, leads: 0 },
			{ inicio: '2026-10-26', simulacoes: 0, leads: 0 },
			{ inicio: '2026-11-02', simulacoes: 0, leads: 0 },
			{ inicio: '2026-11-09', simulacoes: 1, leads: 0 },
			{ inicio: '2026-11-16', simulacoes: 0, leads: 1 }
		]);
		expect(relatorio.maisSelecionadas).toEqual([{ id: 1, nome: 'Login', total: 2 }]);
		expect(relatorio.porTipo).toEqual([{ id: 1, nome: 'Site', total: 2 }]);
		expect(relatorio.porComplexidade).toHaveLength(2);
		expect(relatorio.porComplexidade).toEqual(
			expect.arrayContaining([
				{ complexidade: 'media', total: 1 },
				{ complexidade: 'alta', total: 1 }
			])
		);

		const oitoSemanas = await buscarRelatorio('8-semanas', agora);
		expect(oitoSemanas.semanas).toHaveLength(8);
		expect(oitoSemanas.semanas[0].inicio).toBe('2026-09-28');
		expect(oitoSemanas.porTipo[0].total).toBe(3);

		const ano = await buscarRelatorio('ano', agora);
		expect(ano.semanas[0].inicio).toBe('2025-12-29');
		expect(ano.porTipo[0].total).toBe(3);
	});
});
