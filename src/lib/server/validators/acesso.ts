import { z } from 'zod';

const nome = z
	.string()
	.trim()
	.min(2, 'Informe o nome.')
	.max(80, 'O nome pode ter no máximo 80 caracteres.');

const senhaNova = z.string().min(8, 'A senha precisa de pelo menos 8 caracteres.');

export const perfilSchema = z.object({
	nome,
	email: z.email('Informe um e-mail válido.')
});

export const senhaPerfilSchema = z
	.object({
		senhaAtual: z.string().min(1, 'Informe a senha atual.'),
		senhaNova,
		confirmacao: z.string()
	})
	.refine((dados) => dados.senhaNova === dados.confirmacao, {
		message: 'A confirmação não é igual à nova senha.',
		path: ['confirmacao']
	});

export const novoAdminSchema = z
	.object({
		nome,
		email: z.email('Informe um e-mail válido.'),
		senha: senhaNova,
		confirmacao: z.string()
	})
	.refine((dados) => dados.senha === dados.confirmacao, {
		message: 'A confirmação não é igual à senha.',
		path: ['confirmacao']
	});
