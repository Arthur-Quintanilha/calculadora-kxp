import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { filtroPainel } from '#lib/leads.ts';
import {
	atualizarStatusLead,
	filtrarPainel,
	LeadAdminError,
	listarPainel
} from '#lib/server/services/leads-admin.ts';
import { statusLeadSchema } from '#lib/server/validators/leads.ts';

export const load: PageServerLoad = async ({ url }) => {
	const filtro = filtroPainel(url.searchParams.get('situacao'));
	const todas = await listarPainel();
	const id = url.searchParams.get('id');
	return {
		filtro,
		linhas: filtrarPainel(todas, filtro),
		detalhe: todas.find((linha) => linha.id === id) ?? null,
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
