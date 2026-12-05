import { describe, expect, it } from 'vitest';
import { novoAdminSchema, perfilSchema, senhaPerfilSchema } from './acesso';

describe('acesso do painel', () => {
	it('exige nome e senhas iguais no cadastro de administrador', () => {
		expect(
			novoAdminSchema.safeParse({
				nome: ' Ana ',
				email: 'ana@example.com',
				senha: 'senha-forte',
				confirmacao: 'senha-forte'
			}).success
		).toBe(true);
		expect(
			novoAdminSchema.safeParse({
				nome: 'Ana',
				email: 'ana@example.com',
				senha: 'senha-forte',
				confirmacao: 'outra-senha'
			}).success
		).toBe(false);
	});

	it('recusa senha nova curta e nome vazio', () => {
		expect(perfilSchema.safeParse({ nome: ' ', email: 'ana@example.com' }).success).toBe(false);
		expect(perfilSchema.safeParse({ nome: 'Ana', email: 'nao-e-email' }).success).toBe(false);
		expect(perfilSchema.safeParse({ nome: 'Ana', email: 'ana@example.com' }).success).toBe(true);
		expect(
			senhaPerfilSchema.safeParse({
				senhaAtual: 'atual',
				senhaNova: 'curta',
				confirmacao: 'curta'
			}).success
		).toBe(false);
	});
});
