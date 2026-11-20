import { asc, desc, eq, isNotNull } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { funcionalidades, regrasPreco, tiposProjeto } from '#lib/server/db/schema.ts';
import type { RegraPreco } from './pricing';
import type { CatalogoParaLlm } from './interpretacao';

export type TipoProjeto = typeof tiposProjeto.$inferSelect;
export type Funcionalidade = typeof funcionalidades.$inferSelect;
export type RegraPrecoRegistro = typeof regrasPreco.$inferSelect;

/** Catálogo ativo exibido ao visitante e enviado à LLM (RN14). */
export async function listarCatalogoAtivo() {
	// Consultas em sequência (não em paralelo) de propósito: são pequenas e evitam
	// depender de pipelining no mesmo pool de conexões.
	const tipos = await db
		.select()
		.from(tiposProjeto)
		.where(eq(tiposProjeto.ativo, true))
		.orderBy(asc(tiposProjeto.id));
	const funcs = await db
		.select()
		.from(funcionalidades)
		.where(eq(funcionalidades.ativo, true))
		.orderBy(asc(funcionalidades.ehOutro), asc(funcionalidades.id));
	return { tipos, funcionalidades: funcs };
}

export function catalogoParaLlm(
	c: Awaited<ReturnType<typeof listarCatalogoAtivo>>
): CatalogoParaLlm {
	const outro = c.funcionalidades.find((f) => f.ehOutro);
	if (!outro) throw new Error('O catálogo precisa ter o item “Outro” ativo.');
	return {
		tipos: c.tipos.map((t) => ({ id: t.id, nome: t.nome, descricaoLlm: t.descricaoLlm })),
		funcionalidades: c.funcionalidades.map((f) => ({
			id: f.id,
			nome: f.nome,
			descricaoLlm: f.descricaoLlm
		})),
		idOutro: outro.id
	};
}

/** RN06: a regra vigente é a de maior versão já publicada. */
export async function buscarRegraVigente(): Promise<RegraPrecoRegistro> {
	const [regra] = await db
		.select()
		.from(regrasPreco)
		.where(isNotNull(regrasPreco.vigenteDesde))
		.orderBy(desc(regrasPreco.versao))
		.limit(1);
	if (!regra) throw new Error('Nenhuma regra de preço publicada. Rode `npm run db:seed`.');
	return regra;
}

export function paraRegraDeCalculo(r: RegraPrecoRegistro): RegraPreco {
	return {
		valorHoraCentavos: r.valorHoraCentavos,
		margemPercentual: r.margemPercentual,
		capacidadeSemanalHoras: r.capacidadeSemanalHoras,
		multiplicadorPct: { baixa: r.multBaixaPct, media: r.multMediaPct, alta: r.multAltaPct }
	};
}
