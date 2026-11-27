import { z } from 'zod';

const nomeSchema = z
	.string()
	.trim()
	.min(2, 'Informe o nome.')
	.max(120, 'O nome pode ter no máximo 120 caracteres.');

const descricaoLlmSchema = z
	.string()
	.trim()
	.min(10, 'A descrição para a LLM precisa ter pelo menos 10 caracteres.')
	.max(300, 'A descrição para a LLM pode ter no máximo 300 caracteres.');

const idSchema = z.coerce.number({ error: 'Item inválido.' }).int().positive('Item inválido.');

/** RF11: horas estimadas da funcionalidade. */
export const funcionalidadeSchema = z.object({
	nome: nomeSchema,
	descricaoLlm: descricaoLlmSchema,
	horasEstimadas: z.coerce
		.number({ error: 'Informe as horas estimadas como número.' })
		.int('As horas estimadas devem ser um número inteiro.')
		.min(1, 'As horas estimadas devem ser de 1 a 2.000.')
		.max(2000, 'As horas estimadas devem ser de 1 a 2.000.')
});

/** RF10: o formulário recebe reais e o banco guarda centavos (RN07). */
export const tipoProjetoSchema = z.object({
	nome: nomeSchema,
	descricaoLlm: descricaoLlmSchema,
	custoBaseCentavos: z
		.string()
		.trim()
		.min(1, 'Informe o custo base.')
		.transform(Number)
		.pipe(
			z
				.number({ error: 'Informe o custo base como número.' })
				.min(0, 'O custo base não pode ser negativo.')
				.max(1_000_000, 'O custo base pode ser no máximo R$ 1.000.000,00.')
				.transform((reais) => Math.round(reais * 100))
		)
});

export const alternarSchema = z.object({
	id: idSchema,
	ativo: z.stringbool()
});

export const edicaoFuncionalidadeSchema = funcionalidadeSchema.extend({ id: idSchema });
export const edicaoTipoProjetoSchema = tipoProjetoSchema.extend({ id: idSchema });

export type FuncionalidadeInput = z.infer<typeof funcionalidadeSchema>;
export type TipoProjetoInput = z.infer<typeof tipoProjetoSchema>;
