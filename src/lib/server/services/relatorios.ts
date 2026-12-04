import { count, desc, eq, sql, type SQL } from 'drizzle-orm';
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

	return { semanas: [...semanas], maisSelecionadas, porTipo, porComplexidade };
}
