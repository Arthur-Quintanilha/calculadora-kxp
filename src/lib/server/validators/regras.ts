import { z } from 'zod';

const inteiro = (rotulo: string, minimo: number, maximo: number) =>
	z
		.string()
		.trim()
		.regex(/^\d+$/, `${rotulo} deve ser um número inteiro.`)
		.transform(Number)
		.pipe(
			z
				.number()
				.int()
				.min(minimo, `${rotulo} deve ser de ${minimo} a ${maximo}.`)
				.max(maximo, `${rotulo} deve ser de ${minimo} a ${maximo}.`)
		);

export const regraPrecoSchema = z.object({
	valorHoraCentavos: z
		.string()
		.trim()
		.regex(/^\d+(?:[.,]\d{1,2})?$/, 'Informe um valor da hora com até duas casas decimais.')
		.transform((valor) => Math.round(Number(valor.replace(',', '.')) * 100))
		.pipe(
			z
				.number()
				.int()
				.min(1, 'O valor da hora deve ser maior que zero.')
				.max(100_000_000, 'O valor da hora deve ser de até R$ 1.000.000,00.')
		),
	margemPercentual: inteiro('A margem', 0, 100),
	capacidadeSemanalHoras: inteiro('A capacidade semanal', 1, 2_147_483_647),
	multBaixaPct: inteiro('O multiplicador de complexidade baixa', 1, 2_147_483_647),
	multMediaPct: inteiro('O multiplicador de complexidade média', 1, 2_147_483_647),
	multAltaPct: inteiro('O multiplicador de complexidade alta', 1, 2_147_483_647)
});

export const publicarRegraSchema = z.object({
	id: inteiro('O identificador da versão', 1, 2_147_483_647)
});

export type RegraPrecoInput = z.infer<typeof regraPrecoSchema>;
