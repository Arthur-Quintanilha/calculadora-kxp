import { asc, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { funcionalidades, tiposProjeto } from '#lib/server/db/schema.ts';
import type { FuncionalidadeInput, TipoProjetoInput } from '#lib/server/validators/catalogo.ts';

// Itens nunca são apagados, só desativados: assim saem do site e da LLM mas continuam
// nas simulações já registradas (RN14).

export class CatalogoAdminError extends Error {}

/** 23505 é a violação de unicidade do Postgres, que o drizzle embrulha em outro erro. */
function ehNomeDuplicado(erro: unknown) {
	let atual = erro;
	while (atual instanceof Error) {
		if ((atual as Error & { code?: string }).code === '23505') return true;
		atual = atual.cause;
	}
	return false;
}

/** `nome` é único nas duas tabelas; traduz a violação do banco em mensagem de formulário. */
async function comNomeUnico<T>(acao: () => Promise<T>, mensagem: string) {
	try {
		return await acao();
	} catch (erro) {
		throw ehNomeDuplicado(erro) ? new CatalogoAdminError(mensagem) : erro;
	}
}

/** Catálogo inteiro, com ativos e inativos, para o painel (RF10, RF11). */
export async function listarCatalogoCompleto() {
	const tipos = await db.select().from(tiposProjeto).orderBy(asc(tiposProjeto.id));
	const funcs = await db
		.select()
		.from(funcionalidades)
		.orderBy(asc(funcionalidades.ehOutro), asc(funcionalidades.id));
	return { tipos, funcionalidades: funcs };
}

export async function criarFuncionalidade(dados: FuncionalidadeInput) {
	await comNomeUnico(
		() => db.insert(funcionalidades).values(dados),
		'Já existe uma funcionalidade com esse nome.'
	);
}

export async function atualizarFuncionalidade(id: number, dados: FuncionalidadeInput) {
	await comNomeUnico(async () => {
		const [alterada] = await db
			.update(funcionalidades)
			.set(dados)
			.where(eq(funcionalidades.id, id))
			.returning({ id: funcionalidades.id });
		if (!alterada) throw new CatalogoAdminError('Funcionalidade não encontrada.');
	}, 'Já existe uma funcionalidade com esse nome.');
}

/** RN04: o item “Outro” sustenta a complexidade alta e nunca pode ser desativado. */
export async function alternarFuncionalidade(id: number, ativo: boolean) {
	const [funcionalidade] = await db
		.select()
		.from(funcionalidades)
		.where(eq(funcionalidades.id, id));
	if (!funcionalidade) throw new CatalogoAdminError('Funcionalidade não encontrada.');
	if (funcionalidade.ehOutro && !ativo) {
		throw new CatalogoAdminError('O item “Outro” não pode ser desativado.');
	}
	await db.update(funcionalidades).set({ ativo }).where(eq(funcionalidades.id, id));
}

export async function criarTipoProjeto(dados: TipoProjetoInput) {
	await comNomeUnico(
		() => db.insert(tiposProjeto).values(dados),
		'Já existe um tipo de projeto com esse nome.'
	);
}

export async function atualizarTipoProjeto(id: number, dados: TipoProjetoInput) {
	await comNomeUnico(async () => {
		const [alterado] = await db
			.update(tiposProjeto)
			.set(dados)
			.where(eq(tiposProjeto.id, id))
			.returning({ id: tiposProjeto.id });
		if (!alterado) throw new CatalogoAdminError('Tipo de projeto não encontrado.');
	}, 'Já existe um tipo de projeto com esse nome.');
}

export async function alternarTipoProjeto(id: number, ativo: boolean) {
	const [alterado] = await db
		.update(tiposProjeto)
		.set({ ativo })
		.where(eq(tiposProjeto.id, id))
		.returning({ id: tiposProjeto.id });
	if (!alterado) throw new CatalogoAdminError('Tipo de projeto não encontrado.');
}
