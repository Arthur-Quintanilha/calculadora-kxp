<script lang="ts">
	import { resolve } from '$app/paths';
	import { ROTULO_COMPLEXIDADE, type Complexidade } from '#lib/complexidade.ts';
	import { formatarReais } from '#lib/formatacao.ts';
	import { ROTULO_STATUS, type StatusLead } from '#lib/leads.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const rota = resolve('/admin/(painel)/relatorios');
	const periodos = [
		{ id: '30-dias', nome: '30 dias' },
		{ id: '8-semanas', nome: '8 semanas' },
		{ id: 'ano', nome: 'Ano' }
	];
	const cartao =
		'flex h-full min-w-0 flex-col rounded-2xl border border-white/10 bg-kxp-surface p-5';
	const dataCurta = new Intl.DateTimeFormat('pt-BR', {
		day: '2-digit',
		month: '2-digit',
		timeZone: 'UTC'
	});
	const dataLonga = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' });
	const numero = new Intl.NumberFormat('pt-BR');

	const corStatus: Record<StatusLead, string> = {
		novo: '#3180ff',
		em_contato: '#fbbf24',
		proposta_enviada: '#cbd5e1',
		ganho: '#4ade80',
		perdido: '#64748b'
	};
	const corComplexidade: Record<Complexidade, string> = {
		baixa: '#94a3b8',
		media: '#3180ff',
		alta: '#fbbf24'
	};

	const escalaSemanal = $derived(
		Math.max(0, ...data.semanas.map((semana) => Math.max(semana.simulacoes, semana.leads)))
	);
	const complexidades: Complexidade[] = ['baixa', 'media', 'alta'];
	const porComplexidade = $derived(
		complexidades.map((id) => ({
			id,
			nome: ROTULO_COMPLEXIDADE[id],
			total: data.porComplexidade.find((item) => item.complexidade === id)?.total ?? 0,
			cor: corComplexidade[id]
		}))
	);
	const totalComplexidade = $derived(porComplexidade.reduce((soma, item) => soma + item.total, 0));
	const maiorTipo = $derived(Math.max(0, ...data.porTipo.map((item) => item.total)));
	const maiorFuncionalidade = $derived(
		Math.max(0, ...data.maisSelecionadas.map((item) => item.total))
	);
	const maiorStatus = $derived(Math.max(1, ...data.porStatus.map((item) => item.total)));
	const valorContatos = $derived(
		data.porStatus.reduce((soma, item) => soma + item.valorCentavos, 0)
	);
	const origemDescricao = $derived(data.porOrigem.find((item) => item.id === 'llm')?.total ?? 0);
	const origemManual = $derived(data.porOrigem.find((item) => item.id === 'manual')?.total ?? 0);
	const totalOrigem = $derived(origemDescricao + origemManual);

	let semanaEscolhida = $state<number | null>(null);
	$effect(() => {
		data.periodo;
		semanaEscolhida = null;
	});
	const indiceAtivo = $derived.by(() => {
		if (semanaEscolhida !== null && data.semanas[semanaEscolhida]) return semanaEscolhida;
		for (let i = data.semanas.length - 1; i >= 0; i--) {
			if (data.semanas[i].simulacoes || data.semanas[i].leads) return i;
		}
		return 0;
	});
	const semanaAtiva = $derived(data.semanas[indiceAtivo]);

	const serie = $derived(
		data.semanas.map((semana, indice) => {
			const n = data.semanas.length;
			const x = n <= 1 ? 50 : (indice / (n - 1)) * 100;
			const altura = (valor: number) => (escalaSemanal ? 100 - (valor / escalaSemanal) * 100 : 100);
			return { x, ySim: altura(semana.simulacoes), yLead: altura(semana.leads) };
		})
	);

	const passoRotulo = $derived(data.semanas.length > 12 ? Math.ceil(data.semanas.length / 8) : 1);

	function traco(pontos: { x: number; y: number }[]) {
		return pontos
			.map((ponto, indice) => `${indice === 0 ? 'M' : 'L'}${ponto.x},${ponto.y}`)
			.join(' ');
	}

	const linhaSimulacoes = $derived(traco(serie.map((ponto) => ({ x: ponto.x, y: ponto.ySim }))));
	const linhaLeads = $derived(traco(serie.map((ponto) => ({ x: ponto.x, y: ponto.yLead }))));
	const areaSimulacoes = $derived.by(() => {
		if (serie.length === 0) return '';
		const primeiro = serie[0];
		const ultimo = serie[serie.length - 1];
		return `${linhaSimulacoes} L${ultimo.x},100 L${primeiro.x},100 Z`;
	});

	function anel(totais: number[]) {
		const soma = totais.reduce((acumulado, total) => acumulado + total, 0);
		const ativos = totais.filter((total) => total > 0).length;
		const folga = ativos > 1 ? 1.1 : 0;
		let cursor = 25;
		return totais.map((total) => {
			const bruto = soma ? (total / soma) * 100 : 0;
			const pct = total ? Math.max(0.4, bruto - folga) : 0;
			const desenho = { pct, offset: cursor, visivel: total > 0 };
			cursor -= bruto;
			return desenho;
		});
	}

	const anelComplexidade = $derived(anel(porComplexidade.map((item) => item.total)));
	const meioEscala = $derived(Math.round(escalaSemanal / 2));
</script>

<svelte:head><title>Relatórios · Painel da calculadora</title></svelte:head>

<header class="flex flex-wrap items-end justify-between gap-4">
	<div>
		<h1 class="text-3xl font-bold text-white">Relatórios</h1>
		<p class="mt-2 max-w-2xl text-slate-400">
			Volume, contato e faixa de preço das simulações do período, no horário de Brasília.
		</p>
	</div>
	<nav
		aria-label="Período dos relatórios"
		class="flex flex-wrap gap-1 rounded-lg border border-white/10 p-1"
	>
		{#each periodos as periodo (periodo.id)}
			<a
				href="{rota}?periodo={periodo.id}"
				aria-current={data.periodo === periodo.id ? 'page' : undefined}
				class="rounded-md px-3 py-2 text-sm text-slate-300 no-underline hover:bg-white/5 hover:text-white aria-[current=page]:bg-kxp-blue-500/20 aria-[current=page]:font-medium aria-[current=page]:text-white"
				>{periodo.nome}</a
			>
		{/each}
	</nav>
</header>

<div class="@container mt-6">
	<div class="grid grid-cols-1 items-stretch gap-4 @md:grid-cols-2 @4xl:grid-cols-12">
		<div class="{cartao} @4xl:col-span-3">
			<p class="text-sm text-slate-400">Simulações</p>
			<p class="mt-2 font-display text-3xl font-bold text-white tabular-nums">
				{numero.format(data.resumo.simulacoes)}
			</p>
		</div>
		<div class="{cartao} @4xl:col-span-3">
			<p class="text-sm text-slate-400">Pedidos de contato</p>
			<p class="mt-2 font-display text-3xl font-bold text-white tabular-nums">
				{numero.format(data.resumo.comContato)}
			</p>
			<p class="mt-1 text-sm text-slate-400">
				{numero.format(data.resumo.taxaContatoPct)}% das simulações
			</p>
		</div>
		<div class="{cartao} @4xl:col-span-3">
			<p class="text-sm text-slate-400">Ticket médio</p>
			<p class="mt-2 font-display text-3xl font-bold text-white tabular-nums">
				{formatarReais(data.resumo.ticketMedioCentavos)}
			</p>
			<p class="mt-1 text-sm text-slate-400">Centro da faixa de custo</p>
		</div>
		<div class="{cartao} @4xl:col-span-3">
			<p class="text-sm text-slate-400">Negócios ganhos</p>
			<p class="mt-2 font-display text-3xl font-bold text-white tabular-nums">
				{numero.format(data.resumo.ganhos)}
			</p>
			<p class="mt-1 text-sm text-slate-400">
				{formatarReais(data.resumo.valorGanhoCentavos)} no centro da faixa
			</p>
		</div>

		<section class="{cartao} @md:col-span-2 @4xl:col-span-8" aria-labelledby="volume-semanal">
			<div class="flex flex-wrap items-baseline justify-between gap-3">
				<h2 id="volume-semanal" class="text-lg font-semibold text-white">Volume por semana</h2>
				<ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-300">
					<li class="flex items-center gap-2">
						<span aria-hidden="true" class="size-2.5 rounded-full bg-kxp-blue-400"></span>Simulações
					</li>
					<li class="flex items-center gap-2">
						<span aria-hidden="true" class="size-2.5 rounded-full bg-teal-300"></span>Leads
					</li>
				</ul>
			</div>
			{#if escalaSemanal}
				<div class="relative mt-4 min-h-56 flex-1">
					<div
						class="absolute inset-y-0 left-0 flex w-8 flex-col justify-between pb-6 text-right text-[11px] text-slate-400 tabular-nums"
					>
						<span>{numero.format(escalaSemanal)}</span>
						<span>{numero.format(meioEscala)}</span>
						<span>0</span>
					</div>
					<div class="absolute top-0 right-0 bottom-6 left-8">
						<svg
							aria-hidden="true"
							viewBox="0 0 100 100"
							preserveAspectRatio="none"
							class="h-full w-full overflow-visible"
						>
							<line
								x1="0"
								y1="0"
								x2="100"
								y2="0"
								stroke="white"
								stroke-opacity="0.08"
								vector-effect="non-scaling-stroke"
							/>
							<line
								x1="0"
								y1="50"
								x2="100"
								y2="50"
								stroke="white"
								stroke-opacity="0.08"
								vector-effect="non-scaling-stroke"
							/>
							<line
								x1="0"
								y1="100"
								x2="100"
								y2="100"
								stroke="white"
								stroke-opacity="0.18"
								vector-effect="non-scaling-stroke"
							/>
							{#if serie[indiceAtivo]}
								<line
									x1={serie[indiceAtivo].x}
									y1="0"
									x2={serie[indiceAtivo].x}
									y2="100"
									stroke="white"
									stroke-opacity="0.35"
									vector-effect="non-scaling-stroke"
								/>
							{/if}
							<path d={areaSimulacoes} fill="#3180ff" fill-opacity="0.18" />
							<path
								d={linhaSimulacoes}
								fill="none"
								stroke="#3180ff"
								stroke-width="2"
								vector-effect="non-scaling-stroke"
							/>
							<path
								d={linhaLeads}
								fill="none"
								stroke="#5eead4"
								stroke-width="2"
								vector-effect="non-scaling-stroke"
							/>
						</svg>
						{#each serie as ponto, indice (data.semanas[indice].inicio)}
							{#if data.semanas.length <= 12 || indice === indiceAtivo}
								<span
									aria-hidden="true"
									class="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-kxp-blue-400"
									style:left="{ponto.x}%"
									style:top="{ponto.ySim}%"
								></span>
								<span
									aria-hidden="true"
									class="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-300"
									style:left="{ponto.x}%"
									style:top="{ponto.yLead}%"
								></span>
							{/if}
						{/each}
						<div class="absolute inset-0 flex">
							{#each data.semanas as semana, indice (semana.inicio)}
								<button
									type="button"
									class="min-w-0 flex-1 rounded-sm hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kxp-blue-400"
									aria-pressed={indice === indiceAtivo}
									aria-label="Semana de {dataLonga.format(new Date(semana.inicio))}. {numero.format(
										semana.simulacoes
									)} {semana.simulacoes === 1 ? 'simulação' : 'simulações'}. {numero.format(
										semana.leads
									)} {semana.leads === 1 ? 'lead com contato' : 'leads com contato'}."
									onmouseenter={() => (semanaEscolhida = indice)}
									onfocus={() => (semanaEscolhida = indice)}
								></button>
							{/each}
						</div>
					</div>
					<div class="absolute right-0 bottom-0 left-8 flex h-6 items-end">
						{#each data.semanas as semana, indice (semana.inicio)}
							<span
								class="min-w-0 flex-1 truncate text-center text-[11px] text-slate-400 tabular-nums"
							>
								{#if indice % passoRotulo === 0 || indice === data.semanas.length - 1}
									{dataCurta.format(new Date(semana.inicio))}
								{/if}
							</span>
						{/each}
					</div>
				</div>
				{#if semanaAtiva}
					<p aria-live="polite" class="mt-3 text-sm text-slate-300">
						Semana de {dataCurta.format(new Date(semanaAtiva.inicio))}:
						<span class="font-medium text-white tabular-nums"
							>{numero.format(semanaAtiva.simulacoes)}</span
						>
						{semanaAtiva.simulacoes === 1 ? 'simulação' : 'simulações'} ·
						<span class="font-medium text-white tabular-nums"
							>{numero.format(semanaAtiva.leads)}</span
						>
						{semanaAtiva.leads === 1 ? 'lead com contato' : 'leads com contato'}
					</p>
				{/if}
			{:else}
				<p class="mt-6 text-sm text-slate-400">Nenhuma simulação ou lead com contato no período.</p>
			{/if}
		</section>

		<section class="{cartao} @md:col-span-2 @4xl:col-span-4" aria-labelledby="andamento">
			<h2 id="andamento" class="text-lg font-semibold text-white">Andamento</h2>
			<p class="mt-1 text-sm text-slate-400">
				{numero.format(data.resumo.comContato)} contatos · {formatarReais(valorContatos)} no centro da
				faixa
			</p>
			<ul class="mt-4 flex flex-1 flex-col justify-center gap-2.5">
				{#each data.porStatus as item (item.status)}
					<li class="grid grid-cols-[minmax(0,1fr)_8.75rem] items-center gap-3">
						<div class="flex justify-center">
							<div
								class="h-7 rounded-md"
								style:width="{Math.max(item.total ? 22 : 6, (item.total / maiorStatus) * 100)}%"
								style:background-color={corStatus[item.status]}
							></div>
						</div>
						<div class="text-sm">
							<p class="text-slate-200">{ROTULO_STATUS[item.status]}</p>
							<p class="text-slate-400 tabular-nums">
								{numero.format(item.total)} · {formatarReais(item.valorCentavos)}
							</p>
						</div>
					</li>
				{/each}
			</ul>
			<p class="mt-3 text-sm text-slate-400">O valor é o centro da faixa, não um contrato.</p>
		</section>

		<section class="{cartao} @md:col-span-2 @4xl:col-span-6" aria-labelledby="tipos">
			<h2 id="tipos" class="text-lg font-semibold text-white">Tipos de projeto</h2>
			{#if maiorTipo}
				<div class="mt-4 flex h-44 items-end gap-3 border-b border-white/15">
					{#each data.porTipo as tipo (tipo.id)}
						<div class="flex h-full min-w-0 flex-1 flex-col justify-end">
							<span class="mb-1 text-center text-xs font-medium text-slate-100 tabular-nums"
								>{numero.format(tipo.total)}</span
							>
							<div
								class="mx-auto w-full max-w-12 rounded-t bg-kxp-blue-400"
								style:height="calc((100% - 1.25rem) * {tipo.total / maiorTipo})"
							></div>
						</div>
					{/each}
				</div>
				<div class="mt-2 flex gap-3">
					{#each data.porTipo as tipo (tipo.id)}
						<p class="min-w-0 flex-1 text-center text-xs text-slate-300">{tipo.nome}</p>
					{/each}
				</div>
			{:else}
				<p class="mt-4 text-sm text-slate-400">Nenhuma simulação no período.</p>
			{/if}
		</section>

		<section class="{cartao} @4xl:col-span-3" aria-labelledby="complexidade">
			<h2 id="complexidade" class="text-lg font-semibold text-white">Complexidade</h2>
			<div class="mt-4 flex flex-1 items-center gap-4">
				<div class="relative size-28 shrink-0">
					<svg aria-hidden="true" viewBox="0 0 42 42" class="size-full">
						<circle
							cx="21"
							cy="21"
							r="15.9"
							fill="none"
							stroke="white"
							stroke-opacity="0.08"
							stroke-width="4"
						/>
						{#each porComplexidade as item, indice (item.id)}
							{#if anelComplexidade[indice].visivel}
								<circle
									cx="21"
									cy="21"
									r="15.9"
									fill="none"
									stroke={item.cor}
									stroke-width="4"
									stroke-dasharray="{anelComplexidade[indice].pct} {100 -
										anelComplexidade[indice].pct}"
									stroke-dashoffset={anelComplexidade[indice].offset}
									pathLength="100"
								/>
							{/if}
						{/each}
					</svg>
					<div class="absolute inset-0 grid place-items-center">
						<span class="font-display text-xl font-bold text-white tabular-nums"
							>{numero.format(totalComplexidade)}</span
						>
					</div>
				</div>
				<ul class="min-w-0 flex-1 space-y-2.5">
					{#each porComplexidade as item (item.id)}
						<li class="flex items-baseline justify-between gap-2 text-sm">
							<span class="flex items-center gap-2 text-slate-200">
								<span
									aria-hidden="true"
									class="size-2.5 rounded-sm"
									style:background-color={item.cor}
								></span>
								{item.nome}
							</span>
							<span class="font-medium text-white tabular-nums">{numero.format(item.total)}</span>
						</li>
					{/each}
				</ul>
			</div>
		</section>

		<section class="{cartao} @4xl:col-span-3" aria-labelledby="origem">
			<h2 id="origem" class="text-lg font-semibold text-white">Origem</h2>
			{#if totalOrigem}
				<div class="flex flex-1 flex-col justify-center gap-4">
					<div class="flex items-end justify-between gap-3">
						<p>
							<span class="block font-display text-3xl font-bold text-white tabular-nums"
								>{numero.format(Math.round((origemDescricao / totalOrigem) * 100))}%</span
							>
							<span class="mt-1 block text-sm text-slate-300">Pela descrição</span>
						</p>
						<p class="text-right">
							<span class="block font-display text-3xl font-bold text-white tabular-nums"
								>{numero.format(Math.round((origemManual / totalOrigem) * 100))}%</span
							>
							<span class="mt-1 block text-sm text-slate-300">Escolha manual</span>
						</p>
					</div>
					<div
						class="flex h-3 overflow-hidden rounded-full bg-white/10"
						role="img"
						aria-label="{numero.format(origemDescricao)} pela descrição e {numero.format(
							origemManual
						)} por escolha manual"
					>
						<div
							class="bg-kxp-blue-400"
							style:width="{(origemDescricao / totalOrigem) * 100}%"
						></div>
						<div class="bg-slate-400" style:width="{(origemManual / totalOrigem) * 100}%"></div>
					</div>
					<p class="text-sm text-slate-400 tabular-nums">
						{numero.format(origemDescricao)} descrições · {numero.format(origemManual)} manuais
					</p>
				</div>
			{:else}
				<p class="mt-4 text-sm text-slate-400">Nenhuma simulação no período.</p>
			{/if}
		</section>

		<section class="{cartao} @md:col-span-2 @4xl:col-span-12" aria-labelledby="funcionalidades">
			<h2 id="funcionalidades" class="text-lg font-semibold text-white">Funcionalidades</h2>
			{#if maiorFuncionalidade}
				<p class="mt-1 text-sm text-slate-400">As mais marcadas nas simulações do período.</p>
				<ol class="mt-4 grid gap-x-10 gap-y-3 @3xl:grid-cols-2">
					{#each data.maisSelecionadas as item, indice (item.id)}
						<li class="grid grid-cols-[1.25rem_minmax(0,1fr)_2rem] items-center gap-3">
							<span class="text-sm text-slate-500 tabular-nums">{indice + 1}</span>
							<div class="min-w-0">
								<p class="truncate text-sm text-slate-200">{item.nome}</p>
								<div aria-hidden="true" class="mt-1.5 h-1.5 rounded-full bg-white/10">
									<div
										class="h-full rounded-full bg-kxp-blue-400"
										style:width="{(item.total / maiorFuncionalidade) * 100}%"
									></div>
								</div>
							</div>
							<span class="text-right text-sm font-medium text-white tabular-nums"
								>{numero.format(item.total)}</span
							>
						</li>
					{/each}
				</ol>
			{:else}
				<p class="mt-3 text-sm text-slate-400">Nenhuma funcionalidade selecionada no período.</p>
			{/if}
		</section>
	</div>
</div>
