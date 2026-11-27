import { describe, expect, it } from 'vitest';
import { alternarSchema, funcionalidadeSchema, tipoProjetoSchema } from './catalogo';

const tipoValido = {
	nome: 'Sistema web',
	descricaoLlm: 'Sistema acessado pelo navegador, com login',
	custoBaseCentavos: '6000'
};

const funcionalidadeValida = {
	nome: 'Login e cadastro',
	descricaoLlm: 'Criação de conta e acesso com e-mail e senha',
	horasEstimadas: '24'
};

describe('tipoProjetoSchema', () => {
	it('converte o custo base de reais para centavos', () => {
		const { custoBaseCentavos } = tipoProjetoSchema.parse(tipoValido);
		expect(custoBaseCentavos).toBe(600_000);
	});

	it('arredonda centavos quebrados', () => {
		const { custoBaseCentavos } = tipoProjetoSchema.parse({
			...tipoValido,
			custoBaseCentavos: '1999.994'
		});
		expect(custoBaseCentavos).toBe(199_999);
	});

	it('recusa custo base vazio, negativo ou não numérico', () => {
		for (const valor of ['', '-1', 'abc']) {
			expect(tipoProjetoSchema.safeParse({ ...tipoValido, custoBaseCentavos: valor }).success).toBe(
				false
			);
		}
	});
});

describe('funcionalidadeSchema', () => {
	it('aceita horas inteiras e descarta espaços em volta do nome', () => {
		const dados = funcionalidadeSchema.parse({ ...funcionalidadeValida, nome: '  Relatórios  ' });
		expect(dados).toMatchObject({ nome: 'Relatórios', horasEstimadas: 24 });
	});

	it('recusa horas vazias, zeradas ou fracionadas', () => {
		for (const valor of ['', '0', '2.5', '2001']) {
			expect(
				funcionalidadeSchema.safeParse({ ...funcionalidadeValida, horasEstimadas: valor }).success
			).toBe(false);
		}
	});

	it('recusa descrição para a LLM curta demais', () => {
		expect(
			funcionalidadeSchema.safeParse({ ...funcionalidadeValida, descricaoLlm: 'curta' }).success
		).toBe(false);
	});
});

describe('alternarSchema', () => {
	it('lê o booleano enviado pelo formulário', () => {
		expect(alternarSchema.parse({ id: '3', ativo: 'false' })).toEqual({ id: 3, ativo: false });
		expect(alternarSchema.parse({ id: '3', ativo: 'true' })).toEqual({ id: 3, ativo: true });
	});
});
