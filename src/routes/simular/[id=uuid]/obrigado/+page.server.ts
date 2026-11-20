import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { buscarSimulacao } from '#lib/server/services/simulacoes.ts';

export const load: PageServerLoad = async ({ params }) => {
	const sim = await buscarSimulacao(params.id);
	if (!sim) error(404, 'Simulação não encontrada.');
	if (!sim.lead) redirect(303, `/simular/${params.id}`);
	return {
		id: sim.id,
		nome: sim.lead.nome.split(' ')[0],
		email: sim.lead.email,
		tipo: sim.tipoProjeto.nome,
		quantidade: sim.itens.length,
		custoMin: sim.custoMinCentavos,
		custoMax: sim.custoMaxCentavos,
		prazoMin: sim.prazoMinSemanas,
		prazoMax: sim.prazoMaxSemanas
	};
};
