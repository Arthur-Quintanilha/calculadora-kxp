import { and, eq, inArray } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import {
	funcionalidades,
	leads,
	simulacaoItens,
	simulacoes,
	tiposProjeto
} from '#lib/server/db/schema.ts';
import { definirComplexidade, definirJustificativa, type Complexidade } from '#lib/complexidade.ts';
import { buscarRegraVigente, paraRegraDeCalculo } from './catalogo';
import { calcularEstimativa } from './pricing';
import type { ConfirmacaoInput, LeadInput } from '#lib/server/validators/simulacao.ts';

export class EntradaInvalidaError extends Error {}

/**
 * Calcula e registra uma simulação (RF05, RF07, RN09).
 * Os itens são relidos do banco: o cliente nunca envia horas nem preços.
 */
export async function criarSimulacao(entrada: ConfirmacaoInput & { justificativa?: string }) {
	const [tipo] = await db
		.select()
		.from(tiposProjeto)
		.where(and(eq(tiposProjeto.id, entrada.tipoProjetoId), eq(tiposProjeto.ativo, true)));
	if (!tipo) throw new EntradaInvalidaError('Tipo de projeto inválido.');

	const ids = [...new Set(entrada.funcionalidadeIds)];
	const itens = await db
		.select()
		.from(funcionalidades)
		.where(and(inArray(funcionalidades.id, ids), eq(funcionalidades.ativo, true)));
	if (itens.length !== ids.length) throw new EntradaInvalidaError('Funcionalidade inválida.');

	const temOutro = itens.some((f) => f.ehOutro);
	const complexidade: Complexidade = definirComplexidade({
		quantidade: itens.length,
		temOutro,
		sugestaoLlm: entrada.origem === 'llm' ? entrada.complexidadeSugerida : undefined
	});

	const regra = await buscarRegraVigente();
	const estimativa = calcularEstimativa(paraRegraDeCalculo(regra), {
		custoBaseCentavos: tipo.custoBaseCentavos,
		horasFuncionalidades: itens.map((f) => f.horasEstimadas),
		complexidade,
		temOutro
	});

	return db.transaction(async (tx) => {
		const [sim] = await tx
			.insert(simulacoes)
			.values({
				tipoProjetoId: tipo.id,
				regraPrecoId: regra.id,
				origem: entrada.origem,
				descricao: entrada.descricao || null,
				complexidade: estimativa.complexidade,
				justificativa: definirJustificativa(
					estimativa.complexidade,
					temOutro,
					entrada.origem === 'llm' ? entrada.justificativa : undefined
				),
				preliminar: estimativa.preliminar,
				horasTotais: estimativa.horasTotais,
				custoMinCentavos: estimativa.custoMinCentavos,
				custoMaxCentavos: estimativa.custoMaxCentavos,
				prazoMinSemanas: estimativa.prazoMinSemanas,
				prazoMaxSemanas: estimativa.prazoMaxSemanas
			})
			.returning({ id: simulacoes.id });

		await tx.insert(simulacaoItens).values(
			itens.map((f) => ({
				simulacaoId: sim.id,
				funcionalidadeId: f.id,
				horas: f.horasEstimadas,
				sugeridaPelaLlm: entrada.origem === 'llm'
			}))
		);
		return sim.id;
	});
}

/** Simulação completa para a tela de resultado. */
export async function buscarSimulacao(id: string) {
	return db.query.simulacoes.findFirst({
		where: eq(simulacoes.id, id),
		with: {
			tipoProjeto: true,
			regraPreco: true,
			itens: { with: { funcionalidade: true } },
			lead: true
		}
	});
}

/** RF08: registra o lead de uma simulação. Cada simulação aceita um único lead. */
export async function registrarLead(dados: LeadInput) {
	const [criado] = await db
		.insert(leads)
		.values({
			simulacaoId: dados.simulacaoId,
			nome: dados.nome,
			email: dados.email.toLowerCase(),
			empresa: dados.empresa || null,
			telefone: dados.telefone || null
		})
		.onConflictDoNothing({ target: leads.simulacaoId })
		.returning({ id: leads.id });
	return criado?.id ?? null;
}
