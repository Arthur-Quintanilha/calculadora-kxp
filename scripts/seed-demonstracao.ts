/**
 * Recria simulações e leads de demonstração (ids d1000000-…).
 * Rode `npm run db:seed` antes, para existir catálogo e regra v1.
 *
 *   npm run db:seed:demo
 *   npx tsx scripts/seed-demonstracao.ts --nuvem
 *
 * `--nuvem` lê a DATABASE_URL de .env.run.yaml e fala com o Cloud SQL
 * pelo proxy em 127.0.0.1:5433. Não apaga simulações reais.
 */
import { readFileSync } from 'node:fs';
import { eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import {
	definirComplexidade,
	justificativaPadrao,
	type Complexidade
} from '../src/lib/complexidade.ts';
import { opcoesDeConexao } from '../src/lib/server/db/conexao.ts';
import * as schema from '../src/lib/server/db/schema.ts';
import { calcularEstimativa, type RegraPreco } from '../src/lib/server/services/pricing.ts';
import type { StatusLead } from '../src/lib/leads.ts';
import { funcionalidadesIniciais } from './catalogo-inicial.ts';

const PREFIXO = 'd1000000-0000-4000-8000-';

function urlDaNuvem() {
	const texto = readFileSync('.env.run.yaml', 'utf8');
	const linha = texto.split(/\r?\n/).find((item) => item.startsWith('DATABASE_URL:'));
	const bruta = linha?.slice('DATABASE_URL:'.length).trim().replace(/^"|"$/g, '');
	if (!bruta) throw new Error('DATABASE_URL ausente em .env.run.yaml');
	const url = new URL(bruta.replace('@/', '@127.0.0.1/'));
	url.hostname = '127.0.0.1';
	url.port = '5433';
	url.searchParams.delete('host');
	return url.toString();
}

const databaseUrl = process.argv.includes('--nuvem') ? urlDaNuvem() : process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL não definida (.env)');

const { url, host } = opcoesDeConexao(databaseUrl);
const client = postgres(url, {
	max: 1,
	...(host ? { host } : {}),
	connection: { TimeZone: 'UTC' }
});
const db = drizzle(client, { schema });

const cenarios: {
	pedido: string;
	tipo: string;
	funcionalidades: string[];
	complexidade: Complexidade;
	forcarLlm?: boolean;
	justificativa?: string;
}[] = [
	{
		pedido: 'App para a clínica marcar consultas e lembrar o paciente no dia.',
		tipo: 'Sistema web',
		funcionalidades: ['Login e cadastro', 'Agendamento de horários', 'Notificações e lembretes'],
		complexidade: 'media'
	},
	{
		pedido: 'Sistema web de estoque para três lojas, com alerta de produto acabando.',
		tipo: 'Sistema web',
		funcionalidades: [
			'Login e cadastro',
			'Gestão de estoque',
			'Notificações e lembretes',
			'Relatórios'
		],
		complexidade: 'media'
	},
	{
		pedido: 'Site institucional com formulário de orçamento e páginas dos serviços.',
		tipo: 'Site institucional',
		funcionalidades: ['Formulário de contato'],
		complexidade: 'baixa'
	},
	{
		pedido: 'App de delivery do restaurante, com cardápio e pagamento no celular.',
		tipo: 'App + sistema web',
		funcionalidades: [
			'Login e cadastro',
			'Entrega',
			'Pagamento online',
			'Rastreamento em tempo real',
			'Painel administrativo'
		],
		complexidade: 'alta',
		forcarLlm: true,
		justificativa:
			'Cardápio, pagamento e rastreamento do entregador no mapa. Essa integração deixa a complexidade alta.'
	},
	{
		pedido: 'Painel para a imobiliária acompanhar visitas e propostas.',
		tipo: 'Sistema web',
		funcionalidades: ['Login e cadastro', 'Agendamento de horários', 'Gestão de propostas'],
		complexidade: 'media'
	},
	{
		pedido: 'Sistema de agendamento da barbearia, com escolha de profissional.',
		tipo: 'Sistema web',
		funcionalidades: ['Login e cadastro', 'Agendamento de horários', 'Notificações e lembretes'],
		complexidade: 'media'
	},
	{
		pedido: 'Área do aluno de um curso online, com aulas e certificado.',
		tipo: 'Sistema web',
		funcionalidades: ['Login e cadastro', 'Conteúdo e certificados'],
		complexidade: 'media'
	},
	{
		pedido: 'App de fidelidade da cafeteria, com pontos a cada compra.',
		tipo: 'Aplicativo mobile',
		funcionalidades: ['Login e cadastro', 'Programa de fidelidade', 'Pagamento online'],
		complexidade: 'media'
	},
	{
		pedido: 'Gestão de ordens de serviço da oficina, do orçamento à entrega.',
		tipo: 'Sistema web',
		funcionalidades: ['Login e cadastro', 'Ordens de serviço', 'Pagamento online'],
		complexidade: 'media'
	},
	{
		pedido: 'Portal da associação de moradores, com boletos e avisos.',
		tipo: 'Sistema web',
		funcionalidades: ['Login e cadastro', 'Cobrança e boletos', 'Notificações e lembretes'],
		complexidade: 'media'
	},
	{
		pedido: 'Catálogo da loja de roupas com pedido pelo WhatsApp e estoque.',
		tipo: 'Sistema web',
		funcionalidades: ['Catálogo de produtos', 'Gestão de estoque', 'Pedido pelo WhatsApp'],
		complexidade: 'media'
	},
	{
		pedido: 'Sistema da transportadora para acompanhar cargas e motoristas.',
		tipo: 'App + sistema web',
		funcionalidades: [
			'Login e cadastro',
			'Rastreamento em tempo real',
			'Painel administrativo',
			'Relatórios'
		],
		complexidade: 'alta',
		forcarLlm: true,
		justificativa:
			'Cargas e motoristas acompanhados ao vivo, com painel e relatórios. A complexidade fica alta.'
	}
];

const pessoas = [
	['Ana Costa', 'Clínica Horizonte'],
	['Bruno Lima', 'Oficina Vila'],
	['Camila Rocha', 'Café Largo'],
	['Diego Alves', 'Imobiliária Serra'],
	['Elena Martins', 'Estúdio Norte'],
	['Felipe Nunes', 'Mercado da Praça'],
	['Giovana Dias', 'Escola Atlas'],
	['Henrique Pires', 'Barbearia Centro'],
	['Isabela Fontes', 'Associação do Bairro'],
	['João Pedro Melo', 'Transportes Vale'],
	['Larissa Campos', 'Restaurante Oliva'],
	['Marcos Teixeira', 'Loja Trama'],
	['Natália Borges', 'Consultório Bem'],
	['Otávio Reis', 'Academia Pista'],
	['Patrícia Gomes', 'Pet Shop Avenida'],
	['Rafael Duarte', 'Construtora Laje'],
	['Sabrina Lopes', 'Floricultura Sol'],
	['Thiago Moreira', 'Escritório Norte'],
	['Vanessa Cruz', 'Hotel Serra'],
	['Wagner Pinto', 'Mercado Bom Preço']
] as const;

function mulberry32(semente: number) {
	let estado = semente;
	return () => {
		estado = (estado + 0x6d2b79f5) | 0;
		let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function idDemo(n: number) {
	return `${PREFIXO}${n.toString(16).padStart(12, '0')}`;
}

function statusDoLead(diasAtras: number, aleatorio: () => number): StatusLead {
	const sorteio = aleatorio();
	if (diasAtras < 7) {
		if (sorteio < 0.7) return 'novo';
		if (sorteio < 0.9) return 'em_contato';
		return 'proposta_enviada';
	}
	if (diasAtras < 28) {
		if (sorteio < 0.2) return 'novo';
		if (sorteio < 0.5) return 'em_contato';
		if (sorteio < 0.75) return 'proposta_enviada';
		if (sorteio < 0.9) return 'ganho';
		return 'perdido';
	}
	if (sorteio < 0.15) return 'proposta_enviada';
	if (sorteio < 0.6) return 'ganho';
	return 'perdido';
}

async function main() {
	await db.insert(schema.funcionalidades).values(funcionalidadesIniciais).onConflictDoNothing();
	const tipos = await db.select().from(schema.tiposProjeto);
	const funcionalidades = await db.select().from(schema.funcionalidades);
	const [regraSalva] = await db
		.select()
		.from(schema.regrasPreco)
		.where(eq(schema.regrasPreco.versao, 1));
	if (tipos.length === 0 || funcionalidades.length === 0 || !regraSalva) {
		throw new Error('Catálogo ou regra v1 ausente. Rode npm run db:seed antes.');
	}

	const regra: RegraPreco = {
		valorHoraCentavos: regraSalva.valorHoraCentavos,
		margemPercentual: regraSalva.margemPercentual,
		capacidadeSemanalHoras: regraSalva.capacidadeSemanalHoras,
		multiplicadorPct: {
			baixa: regraSalva.multBaixaPct,
			media: regraSalva.multMediaPct,
			alta: regraSalva.multAltaPct
		}
	};
	const porNome = new Map(funcionalidades.map((item) => [item.nome, item]));
	const outro = funcionalidades.find((item) => item.ehOutro);
	const aleatorio = mulberry32(20260512);
	const agora = new Date();

	const simulacoes: (typeof schema.simulacoes.$inferInsert)[] = [];
	const itens: (typeof schema.simulacaoItens.$inferInsert)[] = [];
	const leads: (typeof schema.leads.$inferInsert)[] = [];
	let sequencia = 1;

	for (let semana = 39; semana >= 0; semana--) {
		const quantidade = 1 + Math.floor((39 - semana) / 10);
		for (let indice = 0; indice < quantidade; indice++) {
			const diasAtras = semana * 7 + Math.floor(aleatorio() * 6);
			const quando = new Date(agora);
			quando.setUTCHours(13 + Math.floor(aleatorio() * 8), Math.floor(aleatorio() * 60), 0, 0);
			quando.setUTCDate(quando.getUTCDate() - diasAtras);
			if (quando.getTime() > agora.getTime()) quando.setTime(agora.getTime() - 60_000);

			const cenario = cenarios[sequencia % cenarios.length];
			const tipo = tipos.find((item) => item.nome === cenario.tipo);
			if (!tipo) throw new Error(`Tipo ausente no catálogo: ${cenario.tipo}`);
			const escolhidas = cenario.funcionalidades.map((nome) => {
				const item = porNome.get(nome);
				if (!item) throw new Error(`Funcionalidade ausente no catálogo: ${nome}`);
				return item;
			});
			const temOutro = Boolean(outro) && !cenario.forcarLlm && aleatorio() < 0.08;
			const funcionalidadesDaSimulacao = temOutro && outro ? [...escolhidas, outro] : escolhidas;
			const origem = cenario.forcarLlm || aleatorio() < 0.72 ? 'llm' : 'manual';
			const complexidade = definirComplexidade({
				quantidade: funcionalidadesDaSimulacao.length,
				temOutro,
				sugestaoLlm: origem === 'llm' ? cenario.complexidade : undefined
			});
			const estimativa = calcularEstimativa(regra, {
				custoBaseCentavos: tipo.custoBaseCentavos,
				horasFuncionalidades: funcionalidadesDaSimulacao.map((item) => item.horasEstimadas),
				complexidade,
				temOutro
			});
			const [pessoa, empresa] = pessoas[sequencia % pessoas.length];
			const id = idDemo(sequencia);
			const pedido = cenario.pedido;

			simulacoes.push({
				id,
				tipoProjetoId: tipo.id,
				regraPrecoId: regraSalva.id,
				origem,
				descricao: `${pedido} Empresa: ${empresa}.`,
				complexidade: estimativa.complexidade,
				justificativa: temOutro
					? justificativaPadrao(estimativa.complexidade, true)
					: (cenario.justificativa ?? justificativaPadrao(estimativa.complexidade, false)),
				preliminar: estimativa.preliminar,
				horasTotais: estimativa.horasTotais,
				custoMinCentavos: estimativa.custoMinCentavos,
				custoMaxCentavos: estimativa.custoMaxCentavos,
				prazoMinSemanas: estimativa.prazoMinSemanas,
				prazoMaxSemanas: estimativa.prazoMaxSemanas,
				criadoEm: quando
			});
			for (const funcionalidade of funcionalidadesDaSimulacao) {
				itens.push({
					simulacaoId: id,
					funcionalidadeId: funcionalidade.id,
					horas: funcionalidade.horasEstimadas,
					sugeridaPelaLlm: origem === 'llm'
				});
			}

			if (aleatorio() < 0.58) {
				const criadoLead = new Date(quando.getTime() + Math.floor(aleatorio() * 36) * 3_600_000);
				if (criadoLead.getTime() > agora.getTime()) criadoLead.setTime(agora.getTime());
				const status = statusDoLead(diasAtras, aleatorio);
				const atualizado =
					status === 'novo'
						? criadoLead
						: new Date(Math.min(agora.getTime(), criadoLead.getTime() + 5 * 86_400_000));
				const slug = pessoa
					.normalize('NFD')
					.replace(/[\u0300-\u036f]/g, '')
					.toLowerCase()
					.replace(/[^a-z]+/g, '.');
				leads.push({
					id: idDemo(10_000 + sequencia),
					simulacaoId: id,
					nome: pessoa,
					email: `${slug}.${sequencia}@example.com`,
					empresa,
					telefone:
						aleatorio() < 0.7 ? `(31) 9${String(8000 + sequencia).padStart(4, '0')}-0000` : null,
					status,
					criadoEm: criadoLead,
					atualizadoEm: atualizado
				});
			}
			sequencia += 1;
		}
	}

	await db.execute(
		sql`create index if not exists simulacoes_tipo_idx on simulacoes (tipo_projeto_id)`
	);
	await db.execute(
		sql`create index if not exists simulacoes_complexidade_idx on simulacoes (complexidade)`
	);
	await db.execute(sql`create index if not exists leads_criado_em_idx on leads (criado_em)`);
	await db.execute(
		sql`create index if not exists simulacao_itens_funcionalidade_idx on simulacao_itens (funcionalidade_id)`
	);
	await db.execute(sql`delete from simulacoes where id::text like ${PREFIXO + '%'}`);
	await db.insert(schema.simulacoes).values(simulacoes);
	await db.insert(schema.simulacaoItens).values(itens);
	if (leads.length > 0) await db.insert(schema.leads).values(leads);

	console.log(
		`Demonstração: ${simulacoes.length} simulações e ${leads.length} leads. Dados anteriores com esse prefixo foram substituídos.`
	);
}

main()
	.catch((erro) => {
		console.error(erro);
		process.exitCode = 1;
	})
	.finally(() => client.end());
