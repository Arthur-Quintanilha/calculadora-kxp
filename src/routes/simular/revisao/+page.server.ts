import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { listarCatalogoAtivo } from '#lib/server/services/catalogo.ts';
import { lerRascunho, limparRascunho } from '#lib/server/rascunho.ts';
import { acaoCalcular } from '#lib/server/acoes.ts';

export const load: PageServerLoad = async ({ cookies }) => {
	const rascunho = lerRascunho(cookies);
	if (!rascunho) redirect(303, '/');

	const catalogo = await listarCatalogoAtivo();
	const idsAtivos = new Set(catalogo.funcionalidades.map((f) => f.id));
	return {
		rascunho: {
			...rascunho,
			funcionalidadeIds: rascunho.funcionalidadeIds.filter((id) => idsAtivos.has(id))
		},
		tipos: catalogo.tipos.map((t) => ({ id: t.id, nome: t.nome, descricao: t.descricaoLlm })),
		funcionalidades: catalogo.funcionalidades.map((f) => ({
			id: f.id,
			nome: f.nome,
			descricao: f.descricaoLlm,
			ehOutro: f.ehOutro
		}))
	};
};

export const actions: Actions = {
	calcular: async (event) => {
		const rascunho = lerRascunho(event.cookies);
		return acaoCalcular(event, {
			descricao: rascunho?.descricao,
			justificativa: rascunho?.justificativa,
			aoConcluir: () => limparRascunho(event.cookies)
		});
	}
};
