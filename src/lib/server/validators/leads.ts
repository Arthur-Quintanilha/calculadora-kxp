import { z } from 'zod';
import { STATUS_LEAD } from '#lib/leads.ts';

export const statusLeadSchema = z.object({
	id: z.uuid('Lead inválido.'),
	status: z.enum(STATUS_LEAD, { error: 'Situação inválida.' })
});
