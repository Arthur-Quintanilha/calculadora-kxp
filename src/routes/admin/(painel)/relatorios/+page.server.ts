import { z } from 'zod';
import type { PageServerLoad } from './$types';
import { buscarRelatorio } from '#lib/server/services/relatorios.ts';

const periodoSchema = z.enum(['30-dias', '8-semanas', 'ano']).catch('8-semanas');

export const load: PageServerLoad = async ({ parent, url }) => {
	await parent();
	const periodo = periodoSchema.parse(url.searchParams.get('periodo'));
	return { periodo, ...(await buscarRelatorio(periodo)) };
};
