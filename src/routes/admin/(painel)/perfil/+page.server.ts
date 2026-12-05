import { fail, redirect } from '@sveltejs/kit';
import { RESEND_API_KEY } from '$app/env/private';
import type { Actions, PageServerLoad } from './$types';
import {
	PerfilError,
	alterarSenha,
	atualizarDados,
	pedirRedefinicao
} from '#lib/server/services/perfil.ts';
import { perfilSchema, senhaPerfilSchema } from '#lib/server/validators/acesso.ts';

export const load: PageServerLoad = async ({ parent }) => {
	await parent();
	return {};
};

export const actions: Actions = {
	dados: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/admin/login?voltar=/admin/perfil');
		const form = Object.fromEntries(await request.formData());
		const digitado = { nome: String(form.nome ?? ''), email: String(form.email ?? '') };
		const parsed = perfilSchema.safeParse(form);
		if (!parsed.success) {
			return fail(400, { ...digitado, mensagem: parsed.error.issues[0].message });
		}
		try {
			await atualizarDados(locals.user.id, parsed.data.nome, parsed.data.email);
		} catch (erro) {
			if (erro instanceof PerfilError) return fail(400, { ...digitado, mensagem: erro.message });
			throw erro;
		}
		return { salvo: 'dados' as const };
	},
	senha: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/admin/login?voltar=/admin/perfil');
		const form = Object.fromEntries(await request.formData());
		const parsed = senhaPerfilSchema.safeParse(form);
		if (!parsed.success) {
			return fail(400, { mensagemSenha: parsed.error.issues[0].message });
		}
		try {
			await alterarSenha(request.headers, parsed.data.senhaAtual, parsed.data.senhaNova);
		} catch (erro) {
			if (erro instanceof PerfilError) return fail(400, { mensagemSenha: erro.message });
			throw erro;
		}
		return { salvo: 'senha' as const };
	},
	esqueci: async ({ locals }) => {
		if (!locals.user) redirect(303, '/admin/login?voltar=/admin/perfil');
		try {
			await pedirRedefinicao(locals.user.email);
		} catch (erro) {
			if (erro instanceof PerfilError) return fail(400, { mensagemEsqueci: erro.message });
			throw erro;
		}
		return { enviado: true as const, porEmail: Boolean(RESEND_API_KEY) };
	}
};
