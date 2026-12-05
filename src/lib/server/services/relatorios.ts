import { count, desc, eq, sql, type SQL } from 'drizzle-orm';
import { STATUS_LEAD, type StatusLead } from '#lib/leads.ts';
import { db } from '#lib/server/db/index.ts';
import {
	funcionalidades,
	leads,
	simulacaoItens,
	simulacoes,
	tiposProjeto
} from '#lib/server/db/schema.ts';

export type PeriodoRelatorio = '30-dias' | '8-semanas' | 'ano';

const fuso = 'America/Sao_Paulo';

// As colunas timestamp do banco armazenam UTC sem fuso.
const emBrasilia = (utc: SQL) => sql`(${utc} at time zone 'UTC' at time zone ${fuso})`;
const semanaLocal = (utc: SQL) => sql`date_trunc('week', ${emBrasilia(utc)})`;

type Semana = { inicio: string; simulacoes: number; leads: number };

export type ResumoRelatorio = {
	simulacoes: number;
	comContato: number;
	taxaContatoPct: number;
	ticketMedioCentavos: number;
	ganhos: number;
	valorGanhoCentavos: number;
};

export type ContagemRelatorio = { id: string | number; nome: string; total: number };

export type StatusRelatorio = {
	status: StatusLead;
	total: number;
	valorCentavos: number;
};

const origens = [
	{ id: 'llm', nome: 'Pela descrição' },
	{ id: 'manual', nome: 'Escolha manual' }
] as const;

/** Centro da faixa (mínimo + máximo) / 2, em centavos. A média do período sai daqui. */
const centroDaFaixa = sql<number>`(${simulacoes.custoMinCentavos} + ${simulacoes.custoMaxCentavos}) / 2`;

export function montarResumo(entrada: {
	simulacoes: number;
	comContato: number;
	somaCentroCentavos: number;
	ganhos: number;
	valorGanhoCentavos: number;
}): ResumoRelatorio {
	const { simulacoes, comContato, somaCentroCentavos, ganhos, valorGanhoCentavos } = entrada;
	return {
		simulacoes,
		comContato,
		taxaContatoPct: simulacoes ? Math.round((comContato / simulacoes) * 100) : 0,
		ticketMedioCentavos: simulacoes ? Math.round(somaCentroCentavos / simulacoes) : 0,
		ganhos,
		valorGanhoCentavos
	};
}

export function completarContagens(
	ordem: readonly { id: string; nome: string }[],
	achados: { id: string; total: number }[]
): ContagemRelatorio[] {
	return ordem.map((item) => ({
		...item,
		total: Number(achados.find((achado) => achado.id === item.id)?.total ?? 0)
	}));
}

export function completarStatus(
	achados: { status: StatusLead; total: number; valorCentavos: number }[]
): StatusRelatorio[] {
	return STATUS_LEAD.map((status) => {
		const achado = achados.find((item) => item.status === status);
		return {
			status,
			total: Number(achado?.total ?? 0),
			valorCentavos: Number(achado?.valorCentavos ?? 0)
		};
	});
}

export async function buscarRelatorio(periodo: PeriodoRelatorio, agora = new Date()) {
	const fimUtc = sql`(${agora.toISOString()}::timestamptz at time zone 'UTC')`;
	const agoraLocal = emBrasilia(fimUtc);
	const inicios = {
		'30-dias': sql`${agoraLocal}::date - interval '29 days'`,
		'8-semanas': sql`date_trunc('week', ${agoraLocal}) - interval '7 weeks'`,
		ano: sql`date_trunc('year', ${agoraLocal})`
	};
	const inicioLocal = sql`(${inicios[periodo]})`;
	const inicioUtc = sql`(${inicioLocal} at time zone ${fuso} at time zone 'UTC')`;
	const noPeriodo = (data: SQL) => sql`${data} >= ${inicioUtc} and ${data} < ${fimUtc}`;
	const dataSimulacao = sql`${simulacoes.criadoEm}`;
	const dataLead = sql`${leads.criadoEm}`;

	const semanas = await db.execute<Semana>(sql`
		with faixa as (
			select generate_series(
				date_trunc('week', ${inicioLocal}), date_trunc('week', ${agoraLocal}), interval '1 week'
			) as semana
		), totais_simulacoes as (
			select ${semanaLocal(dataSimulacao)} as semana, count(*)::int as total
			from ${simulacoes}
			where ${noPeriodo(dataSimulacao)}
			group by 1
		), totais_leads as (
			select ${semanaLocal(dataLead)} as semana, count(*)::int as total
			from ${leads}
			where ${noPeriodo(dataLead)}
			group by 1
		)
		select to_char(faixa.semana, 'YYYY-MM-DD') as inicio,
			coalesce(totais_simulacoes.total, 0) as simulacoes,
			coalesce(totais_leads.total, 0) as leads
		from faixa
		left join totais_simulacoes using (semana)
		left join totais_leads using (semana)
		order by faixa.semana
	`);

	const simulacoesNoPeriodo = noPeriodo(dataSimulacao);
	const total = count();
	const maisSelecionadas = await db
		.select({ id: funcionalidades.id, nome: funcionalidades.nome, total })
		.from(simulacaoItens)
		.innerJoin(simulacoes, eq(simulacoes.id, simulacaoItens.simulacaoId))
		.innerJoin(funcionalidades, eq(funcionalidades.id, simulacaoItens.funcionalidadeId))
		.where(simulacoesNoPeriodo)
		.groupBy(funcionalidades.id, funcionalidades.nome)
		.orderBy(desc(total), funcionalidades.nome, funcionalidades.id)
		.limit(10);

	const porTipo = await db
		.select({ id: tiposProjeto.id, nome: tiposProjeto.nome, total })
		.from(simulacoes)
		.innerJoin(tiposProjeto, eq(tiposProjeto.id, simulacoes.tipoProjetoId))
		.where(simulacoesNoPeriodo)
		.groupBy(tiposProjeto.id, tiposProjeto.nome)
		.orderBy(desc(total), tiposProjeto.nome, tiposProjeto.id);

	const porComplexidade = await db
		.select({ complexidade: simulacoes.complexidade, total })
		.from(simulacoes)
		.where(simulacoesNoPeriodo)
		.groupBy(simulacoes.complexidade);

	const [linha] = await db
		.select({
			simulacoes: count(),
			comContato: sql<number>`count(${leads.id})::int`,
			somaCentro: sql<number>`coalesce(sum(${centroDaFaixa}), 0)::int`
		})
		.from(simulacoes)
		.leftJoin(leads, eq(leads.simulacaoId, simulacoes.id))
		.where(simulacoesNoPeriodo);

	const statusBruto = await db
		.select({
			status: leads.status,
			total: count(),
			valorCentavos: sql<number>`coalesce(sum(${centroDaFaixa}), 0)::int`
		})
		.from(leads)
		.innerJoin(simulacoes, eq(simulacoes.id, leads.simulacaoId))
		.where(simulacoesNoPeriodo)
		.groupBy(leads.status);

	const origemBruta = await db
		.select({ id: simulacoes.origem, total: count() })
		.from(simulacoes)
		.where(simulacoesNoPeriodo)
		.groupBy(simulacoes.origem);

	const porStatus = completarStatus(statusBruto);
	const ganhos = porStatus.find((item) => item.status === 'ganho');

	return {
		semanas: [...semanas],
		maisSelecionadas,
		porTipo,
		porComplexidade,
		porStatus,
		porOrigem: completarContagens(origens, origemBruta),
		resumo: montarResumo({
			simulacoes: Number(linha?.simulacoes ?? 0),
			comContato: Number(linha?.comContato ?? 0),
			somaCentroCentavos: Number(linha?.somaCentro ?? 0),
			ganhos: ganhos?.total ?? 0,
			valorGanhoCentavos: ganhos?.valorCentavos ?? 0
		})
	};
}
