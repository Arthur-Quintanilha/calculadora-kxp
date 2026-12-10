/** Regras de complexidade compartilhadas entre servidor e tela de revisão (RN03, RN04). */
export type Complexidade = 'baixa' | 'media' | 'alta';

export const ROTULO_COMPLEXIDADE: Record<Complexidade, string> = {
	baixa: 'Baixa',
	media: 'Média',
	alta: 'Alta'
};

/**
 * Complexidade final da simulação.
 * - “Outro” sempre força alta (RN04).
 * - Com sugestão da LLM, vale a sugestão.
 * - Sem LLM (modo manual), usa a quantidade de funcionalidades.
 */
export function definirComplexidade(params: {
	quantidade: number;
	temOutro: boolean;
	sugestaoLlm?: Complexidade;
}): Complexidade {
	if (params.temOutro) return 'alta';
	if (params.sugestaoLlm) return params.sugestaoLlm;
	if (params.quantidade >= 8) return 'alta';
	if (params.quantidade <= 2) return 'baixa';
	return 'media';
}

export const JUSTIFICATIVA_OUTRO =
	'Você marcou “Outro”: a complexidade passa a alta e a estimativa fica preliminar.';

export function definirJustificativa(
	c: Complexidade,
	temOutro: boolean,
	justificativaLlm?: string
): string {
	if (temOutro) return JUSTIFICATIVA_OUTRO;
	if (justificativaLlm) return justificativaLlm;
	if (c === 'alta') return 'Muitas funcionalidades combinadas aumentam o esforço de integração.';
	if (c === 'baixa') return 'Poucas funcionalidades e escopo enxuto.';
	return 'Escopo moderado, com algumas integrações entre as funcionalidades.';
}
