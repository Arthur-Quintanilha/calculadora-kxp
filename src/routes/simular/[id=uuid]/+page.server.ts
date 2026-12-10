import { error, fail, redirect } from '@sveltejs/kit';
import { definirJustificativa, JUSTIFICATIVA_OUTRO } from '#lib/complexidade.ts';
import type { Actions, PageServerLoad } from './$types';
import { buscarSimulacao } from '#lib/server/services/simulacoes.ts';
import { registrarLead } from '#lib/server/services/simulacoes.ts';
import { leadSchema } from '#lib/server/validators/simulacao.ts';

export const load: PageServerLoad = async ({ params }) => {
	const sim = await buscarSimulacao(params.id);
	if (!sim) error(404, 'Simulação não encontrada.');

	const regra = sim.regraPreco;
	const multPct = { baixa: regra.multBaixaPct, media: regra.multMediaPct, alta: regra.multAltaPct }[
		sim.complexidade
	];
	const itens = sim.itens
		.map((i) => ({ nome: i.funcionalidade.nome, horas: i.horas, outro: i.funcionalidade.ehOutro }))
		.sort((a, b) => Number(a.outro) - Number(b.outro));
	// Registros anteriores podem trazer o texto da interpretação mesmo quando “Outro” foi marcado.
	const justificativa = sim.preliminar
		? JUSTIFICATIVA_OUTRO
		: (sim.justificativa ??
			(sim.origem === 'manual' ? definirJustificativa(sim.complexidade, false) : null));

	return {
		simulacao: {
			id: sim.id,
			tipo: sim.tipoProjeto.nome,
			complexidade: sim.complexidade,
			justificativa,
			preliminar: sim.preliminar,
			horasTotais: sim.horasTotais,
			custoMin: sim.custoMinCentavos,
			custoMax: sim.custoMaxCentavos,
			prazoMin: sim.prazoMinSemanas,
			prazoMax: sim.prazoMaxSemanas,
			temLead: !!sim.lead
		},
		calculo: {
			itens,
			custoBase: sim.tipoProjeto.custoBaseCentavos,
			valorHora: regra.valorHoraCentavos,
			multPct,
			margem: regra.margemPercentual,
			versao: regra.versao,
			custoCentral: Math.round(
				(sim.tipoProjeto.custoBaseCentavos + regra.valorHoraCentavos * sim.horasTotais) *
					(multPct / 100)
			)
		}
	};
};

export const actions: Actions = {
	lead: async ({ request, params }) => {
		const form = Object.fromEntries(await request.formData());
		const parsed = leadSchema.safeParse({ ...form, simulacaoId: params.id });
		if (!parsed.success) {
			return fail(400, {
				valores: form as Record<string, string>,
				erros: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]))
			});
		}
		await registrarLead(parsed.data);
		redirect(303, `/simular/${params.id}/obrigado`);
	}
};
