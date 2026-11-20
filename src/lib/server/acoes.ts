import { fail, redirect, type RequestEvent } from '@sveltejs/kit';
import { confirmacaoSchema } from '#lib/server/validators/simulacao.ts';
import { criarSimulacao, EntradaInvalidaError } from '#lib/server/services/simulacoes.ts';

/** Ação compartilhada por revisão e modo manual: valida, calcula, grava e vai para o resultado. */
export async function acaoCalcular(
	event: RequestEvent,
	extra: { descricao?: string; justificativa?: string; aoConcluir?: () => void } = {}
) {
	const form = await event.request.formData();
	const parsed = confirmacaoSchema.safeParse({
		tipoProjetoId: form.get('tipoProjetoId'),
		funcionalidadeIds: form.getAll('funcionalidadeIds'),
		origem: form.get('origem'),
		complexidadeSugerida: form.get('complexidadeSugerida') ?? undefined,
		descricao: extra.descricao
	});
	if (!parsed.success) return fail(400, { erro: parsed.error.issues[0].message });

	let id: string;
	try {
		id = await criarSimulacao({ ...parsed.data, justificativa: extra.justificativa });
	} catch (e) {
		if (e instanceof EntradaInvalidaError) return fail(400, { erro: e.message });
		throw e;
	}
	extra.aoConcluir?.();
	redirect(303, `/simular/${id}`);
}
