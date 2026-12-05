import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

/** RN16: só administradores autenticados acessam o painel. */
export const load: LayoutServerLoad = ({ locals, url }) => {
	if (!locals.user) {
		redirect(303, `/admin/login?voltar=${encodeURIComponent(url.pathname + url.search)}`);
	}
	return {
		user: { id: locals.user.id, nome: locals.user.name, email: locals.user.email }
	};
};
