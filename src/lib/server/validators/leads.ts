import { z } from 'zod';
import { PERIODOS_PAINEL, STATUS_LEAD, filtroPainel } from '#lib/leads.ts';

export const consultaPainelSchema = z.object({
	situacao: z
		.string()
		.nullable()
		.transform((valor) => filtroPainel(valor)),
	periodo: z.enum(PERIODOS_PAINEL).catch('todos'),
	tipo: z.string().trim().max(80).catch(''),
	complexidade: z.enum(['todas', 'baixa', 'media', 'alta']).catch('todas'),
	busca: z.string().trim().max(80).catch('')
});

export const statusLeadSchema = z.object({
	id: z.uuid('Lead inválido.'),
	status: z.enum(STATUS_LEAD, { error: 'Situação inválida.' })
});
