import { describe, expect, it } from 'vitest';
import { consultarPainel, filtrarPainel, type LinhaPainel } from './leads-admin';

const linha = (lead: LinhaPainel['lead']): LinhaPainel => ({
	id: lead?.id ?? 'sim',
	protocolo: 'SIM-TESTE',
	criadoEm: '2026-12-05T12:00:00.000Z',
	origem: 'manual',
	complexidade: 'media',
	preliminar: false,
	tipo: 'Sistema web',
	custoMinCentavos: 1,
	custoMaxCentavos: 2,
	prazoMinSemanas: 1,
	prazoMaxSemanas: 2,
	horasTotais: 10,
	descricao: null,
	itens: [],
	lead
});

const comStatus = (status: NonNullable<LinhaPainel['lead']>['status'], id: string) =>
	linha({
		id,
		nome: 'Ana',
		email: 'ana@example.com',
		empresa: null,
		telefone: null,
		status,
		criadoEm: '2026-12-05T12:00:00.000Z'
	});

describe('filtrarPainel', () => {
	const linhas = [linha(null), comStatus('novo', 'a'), comStatus('ganho', 'b')];

	it('separa simulações sem contato', () => {
		expect(filtrarPainel(linhas, 'sem_contato')).toHaveLength(1);
	});

	it('filtra pelo status do lead', () => {
		expect(filtrarPainel(linhas, 'ganho').map((item) => item.lead?.id)).toEqual(['b']);
	});

	it('cruza período, tipo, complexidade, contato e texto', () => {
		const agora = new Date('2026-12-10T15:00:00.000Z');
		const recente: LinhaPainel = {
			...linha(null),
			criadoEm: '2026-12-08T15:00:00.000Z',
			tipo: 'Aplicativo mobile',
			complexidade: 'alta',
			descricao: 'App de delivery'
		};
		const antiga: LinhaPainel = {
			...linha(null),
			id: 'velha',
			criadoEm: '2025-06-01T15:00:00.000Z',
			tipo: 'Aplicativo mobile',
			complexidade: 'alta'
		};
		const comContato: LinhaPainel = {
			...comStatus('novo', 'a'),
			criadoEm: '2026-12-09T15:00:00.000Z',
			tipo: 'Aplicativo mobile',
			complexidade: 'alta',
			descricao: 'Outro sistema'
		};
		const base = {
			situacao: 'todas' as const,
			periodo: 'todos' as const,
			tipo: '',
			complexidade: 'todas' as const,
			busca: ''
		};

		expect(consultarPainel([recente, antiga, comContato], base, agora)).toHaveLength(3);
		expect(
			consultarPainel([recente, antiga], { ...base, periodo: '30-dias' }, agora).map(
				(item) => item.id
			)
		).toEqual(['sim']);
		expect(
			consultarPainel(
				[recente, comContato],
				{ ...base, situacao: 'com_contato', tipo: 'Aplicativo mobile', complexidade: 'alta' },
				agora
			).map((item) => item.id)
		).toEqual(['a']);
		expect(
			consultarPainel([recente, comContato], { ...base, busca: 'delivery' }, agora)
		).toHaveLength(1);
		expect(consultarPainel([antiga], { ...base, periodo: 'ano' }, agora)).toHaveLength(0);
	});
});
