import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	AdministradorError,
	cadastrarAdministrador,
	listarAdministradores
} from '#lib/server/services/administradores.ts';
import { novoAdminSchema } from '#lib/server/validators/acesso.ts';

export const load: PageServerLoad = async ({ parent }) => {
	await parent();
	return { administradores: await listarAdministradores() };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/admin/login?voltar=/admin/administradores');
		const form = Object.fromEntries(await request.formData());
		const parsed = novoAdminSchema.safeParse(form);
		const digitado = { nome: String(form.nome ?? ''), email: String(form.email ?? '') };
		if (!parsed.success) {
			return fail(400, { ...digitado, mensagem: parsed.error.issues[0].message });
		}
		try {
			await cadastrarAdministrador(parsed.data);
		} catch (erro) {
			if (erro instanceof AdministradorError) {
				return fail(400, { ...digitado, mensagem: erro.message });
			}
			throw erro;
		}
		return { criado: parsed.data.email.toLowerCase() };
	}
};
