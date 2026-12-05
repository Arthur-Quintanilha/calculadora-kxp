/**
 * O postgres.js não aceita `postgres://user:senha@/banco?host=/cloudsql/...`:
 * o host vazio gera `ERR_INVALID_URL`, e o parâmetro `host` da query não vira
 * socket. No Cloud Run o banco escuta em `/cloudsql/PROJETO:REGIAO:INSTANCIA`.
 */
export function opcoesDeConexao(databaseUrl: string): { url: string; host?: string } {
	const normalizada = databaseUrl.replace('@/', '@127.0.0.1/');
	let parsed: URL;
	try {
		parsed = new URL(normalizada);
	} catch {
		return { url: databaseUrl };
	}

	const socket = parsed.searchParams.get('host');
	if (!socket?.startsWith('/')) return { url: databaseUrl };

	parsed.searchParams.delete('host');
	return { url: parsed.toString(), host: socket };
}
