import { resolve } from '$app/paths';
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	criarRegra,
	listarRegras,
	publicarRegra,
	RegrasAdminError
} from '#lib/server/services/regras-admin.ts';
import { publicarRegraSchema, regraPrecoSchema } from '#lib/server/validators/regras.ts';

const rota = resolve('/admin/(painel)/regras');

export const load: PageServerLoad = async ({ parent }) => {
	await parent();
	const regras = await listarRegras();
	return { regras, vigente: regras.find((regra) => regra.vigenteDesde) ?? null };
};

export const actions: Actions = {
	criar: async ({ locals, request }) => {
		if (!locals.user) redirect(303, '/admin/login?voltar=/admin/regras');
		const valores = Object.fromEntries(
			Array.from(await request.formData(), ([nome, valor]) => [
				nome,
				typeof valor === 'string' ? valor : ''
			])
		);
		const parsed = regraPrecoSchema.safeParse(valores);
		if (!parsed.success) {
			return fail(400, { erro: parsed.error.issues[0].message, valores });
		}
		await criarRegra(parsed.data);
		redirect(303, rota);
	},

	publicar: async ({ locals, request }) => {
		if (!locals.user) redirect(303, '/admin/login?voltar=/admin/regras');
		const parsed = publicarRegraSchema.safeParse(Object.fromEntries(await request.formData()));
		if (!parsed.success) return fail(400, { erro: parsed.error.issues[0].message });
		try {
			await publicarRegra(parsed.data.id, locals.user.id);
		} catch (erro) {
			if (erro instanceof RegrasAdminError) return fail(400, { erro: erro.message });
			throw erro;
		}
		redirect(303, rota);
	}
};
