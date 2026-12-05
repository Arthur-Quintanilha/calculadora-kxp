import { describe, expect, it } from 'vitest';
import { filtrarPainel, type LinhaPainel } from './leads-admin';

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
});
