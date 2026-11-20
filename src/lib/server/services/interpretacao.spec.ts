import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/env/private', () => ({ LLM_API_KEY: undefined, LLM_MODEL: undefined }));

const { sanitizarInterpretacao } = await import('./interpretacao');

const catalogo = {
	tipos: [{ id: 1, nome: 'Aplicativo mobile', descricaoLlm: '' }],
	funcionalidades: [
		{ id: 10, nome: 'Login e cadastro', descricaoLlm: '' },
		{ id: 99, nome: 'Outro', descricaoLlm: '' }
	],
	idOutro: 99
};

describe('sanitizarInterpretacao', () => {
	it('troca ids fora do catálogo por “Outro” e força complexidade alta (RN02, RN04)', () => {
		const r = sanitizarInterpretacao(
			{ tipoProjetoId: 1, funcionalidadeIds: [10, 555], complexidade: 'baixa', justificativa: 'x' },
			catalogo
		);
		expect(r.funcionalidadeIds).toEqual([10, 99]);
		expect(r.complexidade).toBe('alta');
	});

	it('mantém a resposta quando tudo está no catálogo', () => {
		const r = sanitizarInterpretacao(
			{ tipoProjetoId: 1, funcionalidadeIds: [10], complexidade: 'media', justificativa: 'x' },
			catalogo
		);
		expect(r).toMatchObject({ tipoProjetoId: 1, funcionalidadeIds: [10], complexidade: 'media' });
	});
});
