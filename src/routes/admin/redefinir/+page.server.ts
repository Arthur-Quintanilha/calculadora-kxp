import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import { z } from 'zod';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '#lib/server/auth.ts';

export const load: PageServerLoad = ({ url }) => ({
	token: url.searchParams.get('token'),
	linkInvalido: url.searchParams.get('error') === 'INVALID_TOKEN'
});

const schema = z
	.object({
		token: z.string().min(1, 'Link inválido. Peça outro.'),
		senha: z.string().min(8, 'Use pelo menos 8 caracteres.'),
		confirmacao: z.string()
	})
	.refine((dados) => dados.senha === dados.confirmacao, {
		message: 'As senhas não são iguais.',
		path: ['confirmacao']
	});

export const actions: Actions = {
	default: async ({ request }) => {
		const form = Object.fromEntries(await request.formData());
		const parsed = schema.safeParse(form);
		if (!parsed.success) {
			return fail(400, {
				token: String(form.token ?? ''),
				mensagem: parsed.error.issues[0].message
			});
		}

		try {
			await auth.api.resetPassword({
				body: { newPassword: parsed.data.senha, token: parsed.data.token }
			});
		} catch (error) {
			if (error instanceof APIError) {
				return fail(400, {
					token: parsed.data.token,
					mensagem: 'Este link expirou ou já foi usado. Peça outro.'
				});
			}
			throw error;
		}

		redirect(303, '/admin/login?redefinida=1');
	}
};
