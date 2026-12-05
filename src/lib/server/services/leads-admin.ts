import { desc, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { leads, simulacoes } from '#lib/server/db/schema.ts';
import { protocolo } from '#lib/formatacao.ts';
import { type FiltroPainel, type StatusLead } from '#lib/leads.ts';

export class LeadAdminError extends Error {}

export type LinhaPainel = {
	id: string;
	protocolo: string;
	criadoEm: string;
	origem: 'llm' | 'manual';
	complexidade: 'baixa' | 'media' | 'alta';
	preliminar: boolean;
	tipo: string;
	custoMinCentavos: number;
	custoMaxCentavos: number;
	prazoMinSemanas: number;
	prazoMaxSemanas: number;
	horasTotais: number;
	descricao: string | null;
	itens: { nome: string; horas: number }[];
	lead: {
		id: string;
		nome: string;
		email: string;
		empresa: string | null;
		telefone: string | null;
		status: StatusLead;
		criadoEm: string;
	} | null;
};

/** Simulações mais recentes primeiro, com o lead quando alguém pediu contato. */
export async function listarPainel(): Promise<LinhaPainel[]> {
	const registros = await db.query.simulacoes.findMany({
		orderBy: [desc(simulacoes.criadoEm)],
		with: {
			tipoProjeto: true,
			itens: { with: { funcionalidade: true } },
			lead: true
		}
	});

	return registros.map((simulacao) => ({
		id: simulacao.id,
		protocolo: protocolo(simulacao.id),
		criadoEm: simulacao.criadoEm.toISOString(),
		origem: simulacao.origem,
		complexidade: simulacao.complexidade,
		preliminar: simulacao.preliminar,
		tipo: simulacao.tipoProjeto.nome,
		custoMinCentavos: simulacao.custoMinCentavos,
		custoMaxCentavos: simulacao.custoMaxCentavos,
		prazoMinSemanas: simulacao.prazoMinSemanas,
		prazoMaxSemanas: simulacao.prazoMaxSemanas,
		horasTotais: simulacao.horasTotais,
		descricao: simulacao.descricao,
		itens: simulacao.itens.map((item) => ({
			nome: item.funcionalidade.nome,
			horas: item.horas
		})),
		lead: simulacao.lead
			? {
					id: simulacao.lead.id,
					nome: simulacao.lead.nome,
					email: simulacao.lead.email,
					empresa: simulacao.lead.empresa,
					telefone: simulacao.lead.telefone,
					status: simulacao.lead.status,
					criadoEm: simulacao.lead.criadoEm.toISOString()
				}
			: null
	}));
}

export function filtrarPainel(linhas: LinhaPainel[], filtro: FiltroPainel) {
	if (filtro === 'todas') return linhas;
	if (filtro === 'sem_contato') return linhas.filter((linha) => !linha.lead);
	return linhas.filter((linha) => linha.lead?.status === filtro);
}

export async function atualizarStatusLead(id: string, status: StatusLead) {
	const [atualizado] = await db
		.update(leads)
		.set({ status, atualizadoEm: new Date() })
		.where(eq(leads.id, id))
		.returning({ id: leads.id });
	if (!atualizado) throw new LeadAdminError('Lead não encontrado.');
}
