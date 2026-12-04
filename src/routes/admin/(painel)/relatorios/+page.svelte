<script lang="ts">
	import { resolve } from '$app/paths';
	import { ROTULO_COMPLEXIDADE, type Complexidade } from '#lib/complexidade.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const rota = resolve('/admin/(painel)/relatorios');
	const periodos = [
		{ id: '30-dias', nome: '30 dias' },
		{ id: '8-semanas', nome: '8 semanas' },
		{ id: 'ano', nome: 'Ano' }
	];
	const cartao = 'min-w-0 rounded-2xl border border-white/10 bg-kxp-surface p-5 sm:p-6';
	const dataCurta = new Intl.DateTimeFormat('pt-BR', {
		day: '2-digit',
		month: '2-digit',
		timeZone: 'UTC'
	});
	const dataLonga = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' });
	const numero = new Intl.NumberFormat('pt-BR');
	const escalaSemanal = $derived(
		Math.max(0, ...data.semanas.map((semana) => Math.max(semana.simulacoes, semana.leads)))
	);
	const complexidades: Complexidade[] = ['baixa', 'media', 'alta'];
	const porComplexidade = $derived(
		complexidades.map((id) => ({
			id,
			nome: ROTULO_COMPLEXIDADE[id],
			total: data.porComplexidade.find((item) => item.complexidade === id)?.total ?? 0
		}))
	);
</script>

<svelte:head><title>Relatórios · Painel da calculadora</title></svelte:head>

<header class="flex flex-wrap items-center justify-between gap-4">
	<h1 class="text-3xl font-bold text-white">Relatórios</h1>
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

<section class="mt-6 {cartao}">
	<h2 id="volume-semanal" class="text-lg font-semibold text-white">
		Simulações e leads com contato por semana
	</h2>
	{#if escalaSemanal}
		<p class="mt-2 text-sm text-slate-400">
			Semanas iniciadas na segunda-feira, no horário de Brasília.
		</p>
		<ul
			class="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-200"
			aria-label="Séries do gráfico"
		>
			<li class="flex items-center gap-2">
				<span aria-hidden="true" class="size-3 rounded-sm bg-kxp-blue-400"></span>Simulações
			</li>
			<li class="flex items-center gap-2">
				<span aria-hidden="true" class="size-3 rounded-sm bg-teal-300"></span>Leads com contato
			</li>
		</ul>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex (permite rolar o gráfico pelo teclado) -->
		<div
			class="mt-5 overflow-x-auto pb-2"
			role="region"
			aria-labelledby="volume-semanal"
			tabindex="0"
		>
			<ul class="flex min-w-full gap-1.5">
				{#each data.semanas as semana (semana.inicio)}
					{@const inicio = new Date(semana.inicio)}
					<li class="min-w-14 flex-1 text-center">
						<span class="sr-only">
							Semana de {dataLonga.format(inicio)}. Simulações: {numero.format(semana.simulacoes)}.
							Leads com contato: {numero.format(semana.leads)}.
						</span>
						<div
							aria-hidden="true"
							class="flex h-36 items-end justify-center gap-1 border-b border-white/15"
						>
							<div
								class="relative w-1/3 max-w-8 rounded-t bg-kxp-blue-400"
								style:height="{(semana.simulacoes / escalaSemanal) * 80}%"
							>
								<span
									class="absolute inset-x-0 bottom-full mb-1 text-xs font-medium text-slate-100 tabular-nums"
									>{numero.format(semana.simulacoes)}</span
								>
							</div>
							<div
								class="relative w-1/3 max-w-8 rounded-t bg-teal-300"
								style:height="{(semana.leads / escalaSemanal) * 80}%"
							>
								<span
									class="absolute inset-x-0 bottom-full mb-1 text-xs font-medium text-slate-100 tabular-nums"
									>{numero.format(semana.leads)}</span
								>
							</div>
						</div>
						<time
							aria-hidden="true"
							datetime={semana.inicio}
							class="mt-2 block text-xs text-slate-300">{dataCurta.format(inicio)}</time
						>
					</li>
				{/each}
			</ul>
		</div>
	{:else}
		<p class="mt-3 text-sm text-slate-400">Nenhuma simulação ou lead com contato no período.</p>
	{/if}
</section>

{#snippet barras(
	titulo: string,
	itens: { id: string | number; nome: string; total: number }[],
	vazio: string
)}
	{@const maior = Math.max(0, ...itens.map((item) => item.total))}
	<section class={cartao}>
		<h2 class="text-lg font-semibold text-white">{titulo}</h2>
		{#if maior}
			<ul class="mt-5 space-y-4">
				{#each itens as item (item.id)}
					<li>
						<div class="flex items-baseline justify-between gap-3 text-sm">
							<span class="min-w-0 wrap-break-word text-slate-200">{item.nome}</span>
							<span class="font-medium text-white tabular-nums">{numero.format(item.total)}</span>
						</div>
						<div aria-hidden="true" class="mt-1.5 h-2 rounded-full bg-white/10">
							<div
								class="h-full rounded-full bg-kxp-blue-400"
								style:width="{(item.total / maior) * 100}%"
							></div>
						</div>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="mt-3 text-sm text-slate-400">{vazio}</p>
		{/if}
	</section>
{/snippet}

<div class="mt-6 grid gap-6 xl:grid-cols-2">
	{@render barras(
		'Funcionalidades mais selecionadas',
		data.maisSelecionadas,
		'Nenhuma funcionalidade selecionada no período.'
	)}
	<div class="grid content-start gap-6">
		{@render barras(
			'Simulações por tipo de projeto',
			data.porTipo,
			'Nenhuma simulação no período.'
		)}
		{@render barras(
			'Simulações por complexidade',
			porComplexidade,
			'Nenhuma simulação no período.'
		)}
	</div>
</div>
