import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import { z } from 'zod';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '#lib/server/auth.ts';

const loginSchema = z.object({
	email: z.email('Informe um e-mail válido.'),
	senha: z.string().min(1, 'Informe a senha.')
});

const destinoSeguro = (voltar: string | null) =>
	voltar && voltar.startsWith('/admin') && !voltar.startsWith('//') ? voltar : '/admin/leads';

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.user) redirect(303, destinoSeguro(url.searchParams.get('voltar')));
	return {};
};

export const actions: Actions = {
	default: async ({ request, url }) => {
		const form = Object.fromEntries(await request.formData());
		const parsed = loginSchema.safeParse(form);
		if (!parsed.success) {
			return fail(400, {
				email: String(form.email ?? ''),
				mensagem: parsed.error.issues[0].message
			});
		}

		try {
			await auth.api.signInEmail({
				body: { email: parsed.data.email, password: parsed.data.senha }
			});
		} catch (error) {
			if (error instanceof APIError) {
				return fail(400, { email: parsed.data.email, mensagem: 'E-mail ou senha incorretos.' });
			}
			return fail(500, { email: parsed.data.email, mensagem: 'Erro inesperado. Tente de novo.' });
		}

		redirect(303, destinoSeguro(url.searchParams.get('voltar')));
	}
};
