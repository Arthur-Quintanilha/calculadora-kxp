import { afterEach, describe, expect, it, vi } from 'vitest';

const env = vi.hoisted(() => ({
	LLM_API_KEY: 'chave-teste' as string | undefined,
	LLM_MODEL: undefined as string | undefined,
	ORIGIN: 'http://localhost:5173'
}));
vi.mock('$app/env/private', () => env);

const { sanitizarInterpretacao, interpretarDescricao, LlmIndisponivelError, MODELO_PADRAO } =
	await import('./interpretacao');

const catalogo = {
	tipos: [{ id: 1, nome: 'Aplicativo mobile', descricaoLlm: '' }],
	funcionalidades: [
		{ id: 10, nome: 'Login e cadastro', descricaoLlm: '' },
		{ id: 99, nome: 'Outro', descricaoLlm: '' }
	],
	idOutro: 99
};

const respostaOk = (content: string, status = 200) =>
	new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status });

afterEach(() => vi.unstubAllGlobals());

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

describe('interpretarDescricao (OpenRouter)', () => {
	it('envia modelo, schema e descrição, e devolve a interpretação', async () => {
		const fetchMock = vi
			.fn()
			.mockResolvedValue(
				respostaOk(
					'```json\n{"tipoProjetoId":1,"funcionalidadeIds":[10],"complexidade":"media","justificativa":"ok"}\n```'
				)
			);
		vi.stubGlobal('fetch', fetchMock);

		const r = await interpretarDescricao('Quero um app com login para meus clientes', catalogo);

		expect(r).toEqual({
			tipoProjetoId: 1,
			funcionalidadeIds: [10],
			complexidade: 'media',
			justificativa: 'ok'
		});
		const [url, init] = fetchMock.mock.calls[0];
		expect(url).toBe('https://openrouter.ai/api/v1/chat/completions');
		const corpo = JSON.parse(init.body);
		expect(corpo.model).toBe(MODELO_PADRAO);
		expect(corpo.response_format.type).toBe('json_schema');
		expect(corpo.reasoning).toEqual({ effort: 'none' });
		expect(corpo.messages[1].content).toContain('Quero um app com login');
		expect(init.headers.Authorization).toBe('Bearer chave-teste');
	});

	it('vira LlmIndisponivelError quando a OpenRouter responde erro', async () => {
		vi.stubGlobal(
			'fetch',
			vi
				.fn()
				.mockResolvedValue(
					new Response(JSON.stringify({ error: { message: 'sem crédito' } }), { status: 402 })
				)
		);
		await expect(interpretarDescricao('descrição qualquer', catalogo)).rejects.toBeInstanceOf(
			LlmIndisponivelError
		);
	});

	it('vira LlmIndisponivelError quando a resposta foge do formato', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respostaOk('{"tipo":"app"}')));
		await expect(interpretarDescricao('descrição qualquer', catalogo)).rejects.toBeInstanceOf(
			LlmIndisponivelError
		);
	});

	it('não chama a API sem chave configurada', async () => {
		env.LLM_API_KEY = undefined;
		const fetchMock = vi.fn();
		vi.stubGlobal('fetch', fetchMock);
		await expect(interpretarDescricao('descrição qualquer', catalogo)).rejects.toBeInstanceOf(
			LlmIndisponivelError
		);
		expect(fetchMock).not.toHaveBeenCalled();
		env.LLM_API_KEY = 'chave-teste';
	});
});
