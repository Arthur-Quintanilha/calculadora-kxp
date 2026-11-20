/**
 * Motor de preço (RN01, RN03–RN05, RN07, RN15).
 * Função pura: não acessa banco nem LLM, então é testável e sempre reproduzível.
 */

export type Complexidade = 'baixa' | 'media' | 'alta';

export interface RegraPreco {
	valorHoraCentavos: number;
	margemPercentual: number;
	capacidadeSemanalHoras: number;
	multiplicadorPct: Record<Complexidade, number>;
}

export interface EntradaCalculo {
	custoBaseCentavos: number;
	horasFuncionalidades: number[];
	complexidade: Complexidade;
	/** O cliente marcou o item “Outro”. */
	temOutro: boolean;
}

export interface Estimativa {
	complexidade: Complexidade;
	preliminar: boolean;
	horasTotais: number;
	custoCentralCentavos: number;
	custoMinCentavos: number;
	custoMaxCentavos: number;
	prazoMinSemanas: number;
	prazoMaxSemanas: number;
}

/** RN15: valores exibidos em múltiplos de R$ 500. */
const PASSO_ARREDONDAMENTO_CENTAVOS = 500_00;

const arredondar = (centavos: number) =>
	Math.round(centavos / PASSO_ARREDONDAMENTO_CENTAVOS) * PASSO_ARREDONDAMENTO_CENTAVOS;

export function calcularEstimativa(regra: RegraPreco, entrada: EntradaCalculo): Estimativa {
	if (entrada.horasFuncionalidades.length === 0) {
		throw new Error('A simulação precisa de pelo menos uma funcionalidade.');
	}

	// RN04: “Outro” força complexidade alta e marca a estimativa como preliminar.
	const complexidade: Complexidade = entrada.temOutro ? 'alta' : entrada.complexidade;
	const mult = regra.multiplicadorPct[complexidade] / 100;
	const margem = regra.margemPercentual / 100;

	const horasTotais = entrada.horasFuncionalidades.reduce((soma, h) => soma + h, 0);
	const custoCentralCentavos = Math.round(
		(entrada.custoBaseCentavos + regra.valorHoraCentavos * horasTotais) * mult
	);
	const horasAjustadas = horasTotais * mult;

	return {
		complexidade,
		preliminar: entrada.temOutro,
		horasTotais,
		custoCentralCentavos,
		custoMinCentavos: arredondar(custoCentralCentavos * (1 - margem)),
		custoMaxCentavos: arredondar(custoCentralCentavos * (1 + margem)),
		prazoMinSemanas: Math.max(
			1,
			Math.round((horasAjustadas * (1 - margem)) / regra.capacidadeSemanalHoras)
		),
		prazoMaxSemanas: Math.max(
			1,
			Math.round((horasAjustadas * (1 + margem)) / regra.capacidadeSemanalHoras)
		)
	};
}

export const formatarReais = (centavos: number) =>
	(centavos / 100).toLocaleString('pt-BR', {
		style: 'currency',
		currency: 'BRL',
		maximumFractionDigits: 0
	});
