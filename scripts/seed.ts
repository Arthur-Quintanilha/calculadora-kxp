/**
 * Popula o banco com o catálogo inicial, a regra de preço v1 e um administrador.
 * Valores de EXEMPLO (os mesmos do protótipo): a KXP deve revisar antes de usar em produção.
 *
 *   npm run db:seed
 */
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { hashPassword } from 'better-auth/crypto';
import * as schema from '../src/lib/server/db/schema.ts';

const { DATABASE_URL, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } = process.env;
if (!DATABASE_URL) throw new Error('DATABASE_URL não definida (.env)');

const client = postgres(DATABASE_URL, { max: 1 });
const db = drizzle(client, { schema });

const tipos = [
	{
		nome: 'Aplicativo mobile',
		descricaoLlm: 'App para iOS e Android usado pelo cliente final',
		custoBaseCentavos: 8_000_00
	},
	{
		nome: 'Sistema web',
		descricaoLlm: 'Sistema acessado pelo navegador, com login',
		custoBaseCentavos: 6_000_00
	},
	{
		nome: 'App + sistema web',
		descricaoLlm: 'App para o cliente e gestão pela web',
		custoBaseCentavos: 12_000_00
	},
	{
		nome: 'Site institucional',
		descricaoLlm: 'Páginas de apresentação e formulários',
		custoBaseCentavos: 3_000_00
	}
];

const funcs = [
	{
		nome: 'Login e cadastro',
		descricaoLlm: 'Criação de conta e acesso com e-mail, senha ou conta Google',
		horasEstimadas: 24
	},
	{
		nome: 'Agendamento de horários',
		descricaoLlm: 'Escolha de serviço, profissional e horário com controle de disponibilidade',
		horasEstimadas: 60
	},
	{
		nome: 'Pagamento online',
		descricaoLlm: 'Cobrança por Pix e cartão dentro do produto, com integração a gateway',
		horasEstimadas: 48
	},
	{
		nome: 'Notificações e lembretes',
		descricaoLlm: 'Avisos por push ou e-mail disparados por eventos',
		horasEstimadas: 16
	},
	{
		nome: 'Painel administrativo',
		descricaoLlm: 'Área interna para gerenciar cadastros, pedidos ou agenda',
		horasEstimadas: 56
	},
	{
		nome: 'Avaliações',
		descricaoLlm: 'Notas e comentários de usuários sobre serviços ou produtos',
		horasEstimadas: 20
	},
	{
		nome: 'Programa de fidelidade',
		descricaoLlm: 'Pontos, cashback ou recompensas por uso recorrente',
		horasEstimadas: 40
	},
	{
		nome: 'Chat com o cliente',
		descricaoLlm: 'Mensagens em tempo real entre usuários e empresa',
		horasEstimadas: 64
	},
	{
		nome: 'Relatórios',
		descricaoLlm: 'Gráficos e exportações de vendas, uso ou faturamento',
		horasEstimadas: 32
	},
	{
		nome: 'Outro',
		descricaoLlm: 'Qualquer necessidade fora do catálogo',
		horasEstimadas: 40,
		ehOutro: true
	}
];

async function main() {
	await db.insert(schema.tiposProjeto).values(tipos).onConflictDoNothing();
	await db.insert(schema.funcionalidades).values(funcs).onConflictDoNothing();
	await db
		.insert(schema.regrasPreco)
		.values({
			versao: 1,
			valorHoraCentavos: 150_00,
			margemPercentual: 15,
			capacidadeSemanalHoras: 40,
			multBaixaPct: 100,
			multMediaPct: 115,
			multAltaPct: 130,
			vigenteDesde: new Date()
		})
		.onConflictDoNothing();

	if (SEED_ADMIN_EMAIL && SEED_ADMIN_PASSWORD) {
		const existente = await db.query.user.findFirst({
			where: eq(schema.user.email, SEED_ADMIN_EMAIL)
		});
		if (!existente) {
			const id = randomUUID();
			const agora = new Date();
			await db.insert(schema.user).values({
				id,
				name: 'Time comercial',
				email: SEED_ADMIN_EMAIL,
				emailVerified: true,
				createdAt: agora,
				updatedAt: agora
			});
			await db.insert(schema.account).values({
				id: randomUUID(),
				accountId: id,
				providerId: 'credential',
				userId: id,
				password: await hashPassword(SEED_ADMIN_PASSWORD),
				createdAt: agora,
				updatedAt: agora
			});
			console.log(`Admin criado: ${SEED_ADMIN_EMAIL}`);
		}
	}
	console.log('Seed concluído.');
}

main()
	.catch((erro) => {
		console.error(erro);
		process.exitCode = 1;
	})
	.finally(() => client.end());
