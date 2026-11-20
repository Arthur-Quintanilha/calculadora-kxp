import type { Cookies } from '@sveltejs/kit';
import { dev } from '$app/env';
import { z } from 'zod';

/**
 * Rascunho entre a descrição e a revisão: guarda a descrição e a interpretação da LLM
 * num cookie httpOnly de curta duração, sem gravar nada no banco antes do cálculo.
 */
const NOME = 'calc_rascunho';

const rascunhoSchema = z.object({
	descricao: z.string().max(1000),
	tipoProjetoId: z.number().int(),
	funcionalidadeIds: z.array(z.number().int()),
	complexidade: z.enum(['baixa', 'media', 'alta']),
	justificativa: z.string().max(400)
});

export type Rascunho = z.infer<typeof rascunhoSchema>;

export function salvarRascunho(cookies: Cookies, r: Rascunho) {
	cookies.set(NOME, JSON.stringify(r), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: !dev,
		maxAge: 60 * 60
	});
}

export function lerRascunho(cookies: Cookies): Rascunho | null {
	const bruto = cookies.get(NOME);
	if (!bruto) return null;
	try {
		const r = rascunhoSchema.safeParse(JSON.parse(bruto));
		return r.success ? r.data : null;
	} catch {
		return null;
	}
}

export function limparRascunho(cookies: Cookies) {
	cookies.delete(NOME, { path: '/' });
}
