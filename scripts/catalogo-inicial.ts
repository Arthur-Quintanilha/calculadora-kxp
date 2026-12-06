/** Catálogo de exemplo. A KXP revisa nomes, horas e custo base antes de usar em produção. */
export const tiposIniciais = [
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

export const funcionalidadesIniciais = [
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
		nome: 'Entrega',
		descricaoLlm:
			'Pedido para entrega com cardápio ou lista de produtos, endereço, carrinho e status até a chegada',
		horasEstimadas: 56
	},
	{
		nome: 'Rastreamento em tempo real',
		descricaoLlm:
			'Posição ao vivo no mapa de entregador, veículo ou carga, atualizada durante o percurso',
		horasEstimadas: 72
	},
	{
		nome: 'Gestão de estoque',
		descricaoLlm: 'Saldo por loja, entrada e saída, e alerta quando o produto acaba',
		horasEstimadas: 48
	},
	{
		nome: 'Gestão de propostas',
		descricaoLlm: 'Registro de visitas, propostas e o andamento de cada negociação',
		horasEstimadas: 40
	},
	{
		nome: 'Conteúdo e certificados',
		descricaoLlm: 'Aulas organizadas em módulos e certificado quando a pessoa conclui',
		horasEstimadas: 36
	},
	{
		nome: 'Ordens de serviço',
		descricaoLlm: 'Abertura, orçamento, execução e entrega do serviço',
		horasEstimadas: 52
	},
	{
		nome: 'Cobrança e boletos',
		descricaoLlm: 'Mensalidades, boletos e segunda via para o associado ou cliente',
		horasEstimadas: 36
	},
	{
		nome: 'Catálogo de produtos',
		descricaoLlm: 'Vitrine com foto, preço e variações do que a loja vende',
		horasEstimadas: 28
	},
	{
		nome: 'Pedido pelo WhatsApp',
		descricaoLlm: 'O cliente monta o pedido e a loja recebe a conversa no WhatsApp',
		horasEstimadas: 24
	},
	{
		nome: 'Formulário de contato',
		descricaoLlm: 'Página com pedido de orçamento enviado para a empresa',
		horasEstimadas: 12
	},
	{
		nome: 'Outro',
		descricaoLlm: 'Qualquer necessidade fora do catálogo',
		horasEstimadas: 40,
		ehOutro: true
	}
];
