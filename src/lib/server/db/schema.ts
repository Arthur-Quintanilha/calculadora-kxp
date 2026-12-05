import { relations } from 'drizzle-orm';
import {
	boolean,
	index,
	integer,
	pgEnum,
	pgTable,
	primaryKey,
	serial,
	text,
	timestamp,
	uuid
} from 'drizzle-orm/pg-core';
import { user } from './auth.schema';

export * from './auth.schema';

// Valores monetários em centavos e multiplicadores em percentual (115 = ×1,15),
// para o cálculo ser exato e reproduzível (RN07).

export const complexidade = pgEnum('complexidade', ['baixa', 'media', 'alta']);
export const origemSimulacao = pgEnum('origem_simulacao', ['llm', 'manual']);
export const statusLead = pgEnum('status_lead', [
	'novo',
	'em_contato',
	'proposta_enviada',
	'ganho',
	'perdido'
]);

/** RF10 — tipos de projeto com custo base. */
export const tiposProjeto = pgTable('tipos_projeto', {
	id: serial('id').primaryKey(),
	nome: text('nome').notNull().unique(),
	descricaoLlm: text('descricao_llm').notNull(),
	custoBaseCentavos: integer('custo_base_centavos').notNull(),
	ativo: boolean('ativo').notNull().default(true),
	criadoEm: timestamp('criado_em').defaultNow().notNull()
});

/** RF11 — catálogo de funcionalidades. `ehOutro` marca o item “Outro” (RN02, RN04). */
export const funcionalidades = pgTable('funcionalidades', {
	id: serial('id').primaryKey(),
	nome: text('nome').notNull().unique(),
	descricaoLlm: text('descricao_llm').notNull(),
	horasEstimadas: integer('horas_estimadas').notNull(),
	ehOutro: boolean('eh_outro').notNull().default(false),
	ativo: boolean('ativo').notNull().default(true),
	criadoEm: timestamp('criado_em').defaultNow().notNull()
});

/** RF12 — regras de preço versionadas. Só uma vigente por vez (RN06). */
export const regrasPreco = pgTable('regras_preco', {
	id: serial('id').primaryKey(),
	versao: integer('versao').notNull().unique(),
	valorHoraCentavos: integer('valor_hora_centavos').notNull(),
	margemPercentual: integer('margem_percentual').notNull(),
	capacidadeSemanalHoras: integer('capacidade_semanal_horas').notNull(),
	multBaixaPct: integer('mult_baixa_pct').notNull(),
	multMediaPct: integer('mult_media_pct').notNull(),
	multAltaPct: integer('mult_alta_pct').notNull(),
	vigenteDesde: timestamp('vigente_desde'),
	publicadaPor: text('publicada_por').references(() => user.id, { onDelete: 'set null' }),
	criadoEm: timestamp('criado_em').defaultNow().notNull()
});

/** RF07 — toda simulação concluída é registrada, com ou sem contato (RN09). */
export const simulacoes = pgTable(
	'simulacoes',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		tipoProjetoId: integer('tipo_projeto_id')
			.notNull()
			.references(() => tiposProjeto.id),
		regraPrecoId: integer('regra_preco_id')
			.notNull()
			.references(() => regrasPreco.id),
		origem: origemSimulacao('origem').notNull(),
		descricao: text('descricao'),
		complexidade: complexidade('complexidade').notNull(),
		justificativa: text('justificativa'),
		preliminar: boolean('preliminar').notNull().default(false),
		horasTotais: integer('horas_totais').notNull(),
		custoMinCentavos: integer('custo_min_centavos').notNull(),
		custoMaxCentavos: integer('custo_max_centavos').notNull(),
		prazoMinSemanas: integer('prazo_min_semanas').notNull(),
		prazoMaxSemanas: integer('prazo_max_semanas').notNull(),
		criadoEm: timestamp('criado_em').defaultNow().notNull()
	},
	(t) => [
		index('simulacoes_criado_em_idx').on(t.criadoEm),
		index('simulacoes_tipo_idx').on(t.tipoProjetoId),
		index('simulacoes_complexidade_idx').on(t.complexidade)
	]
);

/** Itens confirmados de cada simulação, com as horas congeladas no momento do cálculo. */
export const simulacaoItens = pgTable(
	'simulacao_itens',
	{
		simulacaoId: uuid('simulacao_id')
			.notNull()
			.references(() => simulacoes.id, { onDelete: 'cascade' }),
		funcionalidadeId: integer('funcionalidade_id')
			.notNull()
			.references(() => funcionalidades.id),
		horas: integer('horas').notNull(),
		sugeridaPelaLlm: boolean('sugerida_pela_llm').notNull().default(false)
	},
	(t) => [
		primaryKey({ columns: [t.simulacaoId, t.funcionalidadeId] }),
		index('simulacao_itens_funcionalidade_idx').on(t.funcionalidadeId)
	]
);

/** RF08 — lead vinculado a uma simulação (RN10). */
export const leads = pgTable(
	'leads',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		simulacaoId: uuid('simulacao_id')
			.notNull()
			.unique()
			.references(() => simulacoes.id, { onDelete: 'cascade' }),
		nome: text('nome').notNull(),
		email: text('email').notNull(),
		empresa: text('empresa'),
		telefone: text('telefone'),
		status: statusLead('status').notNull().default('novo'),
		criadoEm: timestamp('criado_em').defaultNow().notNull(),
		atualizadoEm: timestamp('atualizado_em')
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(t) => [
		index('leads_email_idx').on(t.email),
		index('leads_status_idx').on(t.status),
		index('leads_criado_em_idx').on(t.criadoEm)
	]
);

export const simulacoesRelations = relations(simulacoes, ({ one, many }) => ({
	tipoProjeto: one(tiposProjeto, {
		fields: [simulacoes.tipoProjetoId],
		references: [tiposProjeto.id]
	}),
	regraPreco: one(regrasPreco, { fields: [simulacoes.regraPrecoId], references: [regrasPreco.id] }),
	itens: many(simulacaoItens),
	lead: one(leads)
}));

export const simulacaoItensRelations = relations(simulacaoItens, ({ one }) => ({
	simulacao: one(simulacoes, {
		fields: [simulacaoItens.simulacaoId],
		references: [simulacoes.id]
	}),
	funcionalidade: one(funcionalidades, {
		fields: [simulacaoItens.funcionalidadeId],
		references: [funcionalidades.id]
	})
}));

export const leadsRelations = relations(leads, ({ one }) => ({
	simulacao: one(simulacoes, { fields: [leads.simulacaoId], references: [simulacoes.id] })
}));
