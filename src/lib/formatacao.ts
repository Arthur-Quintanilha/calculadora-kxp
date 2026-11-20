export const formatarReais = (centavos: number) =>
	(centavos / 100).toLocaleString('pt-BR', {
		style: 'currency',
		currency: 'BRL',
		maximumFractionDigits: 0
	});

export const formatarHoras = (horas: number) => `${horas.toLocaleString('pt-BR')} h`;

export const formatarMultiplicador = (pct: number) =>
	(pct / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 });

/** Protocolo curto e legível a partir do id da simulação. */
export const protocolo = (id: string) => `SIM-${id.slice(0, 8).toUpperCase()}`;
