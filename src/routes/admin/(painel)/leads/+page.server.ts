import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	atualizarStatusLead,
	consultarPainel,
	LeadAdminError,
	listarPainel
} from '#lib/server/services/leads-admin.ts';
import { consultaPainelSchema, statusLeadSchema } from '#lib/server/validators/leads.ts';

export const load: PageServerLoad = async ({ url }) => {
	const consulta = consultaPainelSchema.parse({
		situacao: url.searchParams.get('situacao'),
		periodo: url.searchParams.get('periodo') ?? undefined,
		tipo: url.searchParams.get('tipo') ?? '',
		complexidade: url.searchParams.get('complexidade') ?? undefined,
		busca: url.searchParams.get('q') ?? ''
	});
	const todas = await listarPainel();
	const tipos = [...new Set(todas.map((linha) => linha.tipo))].sort((a, b) =>
		a.localeCompare(b, 'pt-BR')
	);
	return {
		consulta,
		tipos,
		linhas: consultarPainel(todas, consulta),
		totais: {
			simulacoes: todas.length,
			comContato: todas.filter((linha) => linha.lead).length,
			novos: todas.filter((linha) => linha.lead?.status === 'novo').length
		}
	};
};

export const actions: Actions = {
	status: async ({ request, url }) => {
		const form = Object.fromEntries(await request.formData());
		const parsed = statusLeadSchema.safeParse(form);
		if (!parsed.success) {
			return fail(400, { mensagem: parsed.error.issues[0].message });
		}
		try {
			await atualizarStatusLead(parsed.data.id, parsed.data.status);
		} catch (erro) {
			if (erro instanceof LeadAdminError) return fail(400, { mensagem: erro.message });
			throw erro;
		}
		const destino = new URL(url);
		destino.searchParams.delete('erro');
		redirect(303, `${destino.pathname}${destino.search}`);
	}
};
