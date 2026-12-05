import { fail } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import { z } from 'zod';
import type { Actions } from './$types';
import { ORIGIN, RESEND_API_KEY } from '$app/env/private';
import { auth } from '#lib/server/auth.ts';

const schema = z.object({
	email: z.email('Informe um e-mail válido.')
});

export const actions: Actions = {
	default: async ({ request }) => {
		const form = Object.fromEntries(await request.formData());
		const parsed = schema.safeParse(form);
		if (!parsed.success) {
			return fail(400, {
				email: String(form.email ?? ''),
				mensagem: parsed.error.issues[0].message
			});
		}

		try {
			await auth.api.requestPasswordReset({
				body: {
					email: parsed.data.email,
					redirectTo: `${ORIGIN}/admin/redefinir`
				},
				headers: new Headers({ origin: ORIGIN })
			});
		} catch (error) {
			if (error instanceof APIError) {
				return fail(400, {
					email: parsed.data.email,
					mensagem: error.message || 'Não foi possível gerar o link. Tente de novo.'
				});
			}
			throw error;
		}

		return { enviado: true, porEmail: Boolean(RESEND_API_KEY) };
	}
};
