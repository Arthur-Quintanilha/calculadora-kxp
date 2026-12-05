import { describe, expect, it } from 'vitest';
import { opcoesDeConexao } from './conexao';

const socket = '/cloudsql/calculadora-kxp:southamerica-east1:calculadora-kxp-db';

describe('opcoesDeConexao', () => {
	it('mantém a URL local do Postgres', () => {
		const url = 'postgres://kxp:kxp_dev_senha@localhost:5432/calculadora_kxp';
		expect(opcoesDeConexao(url)).toEqual({ url });
	});

	it('aponta o host vazio do Cloud SQL para o socket', () => {
		const opcoes = opcoesDeConexao(`postgres://kxp:senha@/calculadora_kxp?host=${socket}`);
		const parsed = new URL(opcoes.url);
		expect(opcoes.host).toBe(socket);
		expect(parsed.username).toBe('kxp');
		expect(parsed.password).toBe('senha');
		expect(parsed.pathname).toBe('/calculadora_kxp');
		expect(parsed.searchParams.has('host')).toBe(false);
	});
});
