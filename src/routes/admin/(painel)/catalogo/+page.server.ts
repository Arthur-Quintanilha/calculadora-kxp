import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import * as admin from '#lib/server/services/catalogo-admin.ts';
import {
	alternarSchema,
	edicaoFuncionalidadeSchema,
	edicaoTipoProjetoSchema,
	funcionalidadeSchema,
	tipoProjetoSchema
} from '#lib/server/validators/catalogo.ts';

/** A aba e o formulário aberto ficam na URL, para o painel funcionar sem JavaScript. */
const abaDaUrl = (url: URL) =>
	url.searchParams.get('aba') === 'tipos' ? 'tipos' : 'funcionalidades';

const destino = (url: URL) => `/admin/catalogo?aba=${abaDaUrl(url)}`;

export const load: PageServerLoad = async ({ url }) => {
	const { tipos, funcionalidades } = await admin.listarCatalogoCompleto();
	const editar = Number(url.searchParams.get('editar'));
	return {
		tipos,
		funcionalidades,
		aba: abaDaUrl(url),
		novo: url.searchParams.has('novo'),
		editar: Number.isInteger(editar) && editar > 0 ? editar : null
	};
};

/**
 * Erros de regra de negócio viram mensagem no formulário; o resto sobe.
 * Os valores enviados voltam para a tela não perder o que foi digitado.
 */
async function executar(acao: () => Promise<void>, url: URL, valores: Valores) {
	try {
		await acao();
	} catch (erro) {
		if (erro instanceof admin.CatalogoAdminError) {
			return fail(400, { erro: erro.message, valores });
		}
		throw erro;
	}
	redirect(303, destino(url));
}

type Valores = Record<string, string>;

const dadosDoFormulario = async (request: Request): Promise<Valores> =>
	Object.fromEntries(
		[...(await request.formData())].map(([chave, valor]) => [chave, String(valor)])
	);

export const actions: Actions = {
	criarFuncionalidade: async ({ request, url }) => {
		const valores = await dadosDoFormulario(request);
		const parsed = funcionalidadeSchema.safeParse(valores);
		if (!parsed.success) return fail(400, { erro: parsed.error.issues[0].message, valores });
		return executar(() => admin.criarFuncionalidade(parsed.data), url, valores);
	},

	salvarFuncionalidade: async ({ request, url }) => {
		const valores = await dadosDoFormulario(request);
		const parsed = edicaoFuncionalidadeSchema.safeParse(valores);
		if (!parsed.success) return fail(400, { erro: parsed.error.issues[0].message, valores });
		const { id, ...dados } = parsed.data;
		return executar(() => admin.atualizarFuncionalidade(id, dados), url, valores);
	},

	alternarFuncionalidade: async ({ request, url }) => {
		const valores = await dadosDoFormulario(request);
		const parsed = alternarSchema.safeParse(valores);
		if (!parsed.success) return fail(400, { erro: parsed.error.issues[0].message, valores });
		return executar(
			() => admin.alternarFuncionalidade(parsed.data.id, parsed.data.ativo),
			url,
			valores
		);
	},

	criarTipo: async ({ request, url }) => {
		const valores = await dadosDoFormulario(request);
		const parsed = tipoProjetoSchema.safeParse(valores);
		if (!parsed.success) return fail(400, { erro: parsed.error.issues[0].message, valores });
		return executar(() => admin.criarTipoProjeto(parsed.data), url, valores);
	},

	salvarTipo: async ({ request, url }) => {
		const valores = await dadosDoFormulario(request);
		const parsed = edicaoTipoProjetoSchema.safeParse(valores);
		if (!parsed.success) return fail(400, { erro: parsed.error.issues[0].message, valores });
		const { id, ...dados } = parsed.data;
		return executar(() => admin.atualizarTipoProjeto(id, dados), url, valores);
	},

	alternarTipo: async ({ request, url }) => {
		const valores = await dadosDoFormulario(request);
		const parsed = alternarSchema.safeParse(valores);
		if (!parsed.success) return fail(400, { erro: parsed.error.issues[0].message, valores });
		return executar(
			() => admin.alternarTipoProjeto(parsed.data.id, parsed.data.ativo),
			url,
			valores
		);
	}
};
