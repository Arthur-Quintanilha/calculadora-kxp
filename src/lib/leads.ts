export const STATUS_LEAD = ['novo', 'em_contato', 'proposta_enviada', 'ganho', 'perdido'] as const;

export type StatusLead = (typeof STATUS_LEAD)[number];

export const ROTULO_STATUS: Record<StatusLead, string> = {
	novo: 'Novo',
	em_contato: 'Em contato',
	proposta_enviada: 'Proposta enviada',
	ganho: 'Ganho',
	perdido: 'Perdido'
};

export type FiltroPainel = 'todas' | 'sem_contato' | StatusLead;

export function filtroPainel(valor: string | null): FiltroPainel {
	if (valor === 'sem_contato') return valor;
	if (STATUS_LEAD.some((status) => status === valor)) return valor as StatusLead;
	return 'todas';
}
