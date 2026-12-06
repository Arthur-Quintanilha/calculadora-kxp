import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	atualizarStatusLead,
	buscarSimulacao,
	LeadAdminError
} from '#lib/server/services/leads-admin.ts';
import { statusLeadSchema } from '#lib/server/validators/leads.ts';

export const load: PageServerLoad = async ({ params }) => {
	const detalhe = await buscarSimulacao(params.id);
	if (!detalhe) error(404, 'Simulação não encontrada.');
	return { detalhe };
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
		redirect(303, `${url.pathname}${url.search}`);
	}
};
