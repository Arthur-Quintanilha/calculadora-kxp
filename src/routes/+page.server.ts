import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { descricaoSchema } from '#lib/server/validators/simulacao.ts';
import { verificarTurnstile } from '#lib/server/services/turnstile.ts';
import { consumirInterpretacao } from '#lib/server/services/limite-uso.ts';
import { catalogoParaLlm, listarCatalogoAtivo } from '#lib/server/services/catalogo.ts';
import {
	interpretarDescricao,
	LlmIndisponivelError,
	type Interpretacao
} from '#lib/server/services/interpretacao.ts';
import { salvarRascunho } from '#lib/server/rascunho.ts';

export const actions: Actions = {
	interpretar: async (event) => {
		const form = await event.request.formData();
		const descricao = String(form.get('descricao') ?? '');
		const parsed = descricaoSchema.safeParse({
			descricao,
			turnstileToken: form.get('cf-turnstile-response') ?? undefined
		});
		if (!parsed.success) return fail(400, { descricao, erro: parsed.error.issues[0].message });

		const ip = event.getClientAddress();
		if (!(await verificarTurnstile(parsed.data.turnstileToken, ip))) {
			return fail(400, {
				descricao,
				erro: 'Não conseguimos confirmar que você não é um robô. Tente de novo.'
			});
		}

		// RN11: acima do limite, só o modo manual.
		if (!consumirInterpretacao(ip)) redirect(303, '/simular/manual?motivo=limite');

		let interpretacao: Interpretacao;
		try {
			const catalogo = await listarCatalogoAtivo();
			interpretacao = await interpretarDescricao(parsed.data.descricao, catalogoParaLlm(catalogo));
		} catch (e) {
			if (e instanceof LlmIndisponivelError) {
				console.warn(e.message);
				redirect(303, '/simular/manual?motivo=indisponivel');
			}
			throw e;
		}

		salvarRascunho(event.cookies, { descricao: parsed.data.descricao, ...interpretacao });
		redirect(303, '/simular/revisao');
	}
};
