import type { Actions, PageServerLoad } from './$types';
import { listarCatalogoAtivo } from '#lib/server/services/catalogo.ts';
import { acaoCalcular } from '#lib/server/acoes.ts';

const AVISOS: Record<string, string> = {
	indisponivel: 'A interpretação automática não está disponível agora.',
	limite: 'Você atingiu o limite de descrições por hora.'
};

export const load: PageServerLoad = async ({ url }) => {
	const catalogo = await listarCatalogoAtivo();
	return {
		aviso: AVISOS[url.searchParams.get('motivo') ?? ''] ?? null,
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
	calcular: (event) => acaoCalcular(event)
};
