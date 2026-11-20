import { z } from 'zod';

/** RN13: descrição entre 30 e 1.000 caracteres. */
export const descricaoSchema = z.object({
	descricao: z
		.string()
		.trim()
		.min(30, 'Descreva o projeto com pelo menos 30 caracteres.')
		.max(1000, 'A descrição pode ter no máximo 1.000 caracteres.'),
	turnstileToken: z.string().optional()
});

/** RF03/RF04: itens confirmados na revisão ou escolhidos no modo manual. */
export const confirmacaoSchema = z.object({
	tipoProjetoId: z.coerce.number().int().positive(),
	funcionalidadeIds: z
		.array(z.coerce.number().int().positive())
		.min(1, 'Escolha pelo menos uma funcionalidade.'),
	origem: z.enum(['llm', 'manual']),
	descricao: z.string().trim().max(1000).optional(),
	complexidadeSugerida: z.enum(['baixa', 'media', 'alta']).optional()
});

/** RN10: nome e e-mail obrigatórios; empresa e telefone opcionais. */
export const leadSchema = z.object({
	simulacaoId: z.uuid(),
	nome: z.string().trim().min(2, 'Informe o seu nome.').max(120),
	email: z.email('Informe um e-mail válido.'),
	empresa: z.string().trim().max(120).optional().or(z.literal('')),
	telefone: z.string().trim().max(30).optional().or(z.literal(''))
});

export type DescricaoInput = z.infer<typeof descricaoSchema>;
export type ConfirmacaoInput = z.infer<typeof confirmacaoSchema>;
export type LeadInput = z.infer<typeof leadSchema>;
