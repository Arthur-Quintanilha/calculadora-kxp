/**
 * RN11: até 5 interpretações por LLM por IP a cada hora.
 * Em memória: suficiente para uma instância. Com várias instâncias, mover para o banco ou Redis.
 */
const JANELA_MS = 60 * 60 * 1000;
const LIMITE = 5;
const usos = new Map<string, number[]>();

export function consumirInterpretacao(chave: string, agora = Date.now()): boolean {
	const recentes = (usos.get(chave) ?? []).filter((t) => agora - t < JANELA_MS);
	if (recentes.length >= LIMITE) {
		usos.set(chave, recentes);
		return false;
	}
	recentes.push(agora);
	usos.set(chave, recentes);
	return true;
}
