export const STATUS_LEAD = ['novo', 'em_contato', 'proposta_enviada', 'ganho', 'perdido'] as const;

export type StatusLead = (typeof STATUS_LEAD)[number];

export const ROTULO_STATUS: Record<StatusLead, string> = {
	novo: 'Novo',
	em_contato: 'Em contato',
	proposta_enviada: 'Proposta enviada',
	ganho: 'Ganho',
	perdido: 'Perdido'
};

export type FiltroPainel = 'todas' | 'com_contato' | 'sem_contato' | StatusLead;

export const PERIODOS_PAINEL = ['todos', '7-dias', '30-dias', '90-dias', 'ano'] as const;

export type PeriodoPainel = (typeof PERIODOS_PAINEL)[number];

export const ROTULO_PERIODO: Record<PeriodoPainel, string> = {
	todos: 'Todo o período',
	'7-dias': 'Últimos 7 dias',
	'30-dias': 'Últimos 30 dias',
	'90-dias': 'Últimos 90 dias',
	ano: 'Este ano'
};

export function filtroPainel(valor: string | null): FiltroPainel {
	if (valor === 'com_contato' || valor === 'sem_contato') return valor;
	if (STATUS_LEAD.some((status) => status === valor)) return valor as StatusLead;
	return 'todas';
}
