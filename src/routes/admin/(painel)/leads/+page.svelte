<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import { ROTULO_COMPLEXIDADE, type Complexidade } from '#lib/complexidade.ts';
	import { formatarHoras, formatarReais } from '#lib/formatacao.ts';
	import {
		PERIODOS_PAINEL,
		ROTULO_PERIODO,
		ROTULO_STATUS,
		STATUS_LEAD,
		type FiltroPainel
	} from '#lib/leads.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const cabecalho = 'px-4 py-3 text-left text-sm font-medium text-slate-400';
	const celula = 'px-4 py-3.5 align-top';
	const campo =
		'rounded-lg border-white/20 bg-kxp-ink text-sm text-slate-100 focus:border-kxp-blue-400 focus:ring-kxp-blue-400';

	const filtros: { id: FiltroPainel; rotulo: string }[] = [
		{ id: 'todas', rotulo: 'Todas' },
		{ id: 'com_contato', rotulo: 'Com contato' },
		{ id: 'sem_contato', rotulo: 'Sem contato' },
		...STATUS_LEAD.map((status) => ({ id: status, rotulo: ROTULO_STATUS[status] }))
	];
	const complexidades: Complexidade[] = ['baixa', 'media', 'alta'];
	const consultaAtiva = $derived(
		data.consulta.situacao !== 'todas' ||
			data.consulta.periodo !== 'todos' ||
			data.consulta.tipo !== '' ||
			data.consulta.complexidade !== 'todas' ||
			data.consulta.busca !== ''
	);

	const quando = (iso: string) =>
		new Date(iso).toLocaleString('pt-BR', {
			dateStyle: 'short',
			timeStyle: 'short',
			timeZone: 'America/Sao_Paulo'
		});

	const paramsDaConsulta = (situacao: FiltroPainel = data.consulta.situacao) => {
		const params = new SvelteURLSearchParams();
		if (situacao !== 'todas') params.set('situacao', situacao);
		if (data.consulta.periodo !== 'todos') params.set('periodo', data.consulta.periodo);
		if (data.consulta.tipo) params.set('tipo', data.consulta.tipo);
		if (data.consulta.complexidade !== 'todas')
			params.set('complexidade', data.consulta.complexidade);
		if (data.consulta.busca) params.set('q', data.consulta.busca);
		return params.toString();
	};
	const consultaAtual = $derived(paramsDaConsulta());
</script>

<svelte:head><title>Leads e simulações · Painel da calculadora</title></svelte:head>

<header>
	<h1 class="text-3xl font-bold text-white">Leads e simulações</h1>
	<p class="mt-2 max-w-2xl text-slate-400">
		Cada uso da calculadora fica aqui. Quando a pessoa pede orçamento, o contato entra na mesma
		linha e a situação pode ser atualizada.
	</p>
</header>

<dl class="mt-6 grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">
	<div class="rounded-xl border border-white/10 px-4 py-3">
		<dt class="text-sm text-slate-400">Simulações</dt>
		<dd class="font-display text-2xl font-bold text-white">{data.totais.simulacoes}</dd>
	</div>
	<div class="rounded-xl border border-white/10 px-4 py-3">
		<dt class="text-sm text-slate-400">Com contato</dt>
		<dd class="font-display text-2xl font-bold text-white">{data.totais.comContato}</dd>
	</div>
	<div class="rounded-xl border border-white/10 px-4 py-3">
		<dt class="text-sm text-slate-400">Novos</dt>
		<dd class="font-display text-2xl font-bold text-white">{data.totais.novos}</dd>
	</div>
</dl>

<form method="get" class="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
	{#if data.consulta.situacao !== 'todas'}
		<input type="hidden" name="situacao" value={data.consulta.situacao} />
	{/if}
	<label class="flex flex-col gap-1.5 text-sm text-slate-200">
		Buscar
		<input
			name="q"
			value={data.consulta.busca}
			maxlength="80"
			placeholder="Protocolo, nome, e-mail ou texto"
			class={campo}
		/>
	</label>
	<label class="flex flex-col gap-1.5 text-sm text-slate-200">
		Período
		<select name="periodo" class={campo}>
			{#each PERIODOS_PAINEL as periodo (periodo)}
				<option value={periodo} selected={data.consulta.periodo === periodo}>
					{ROTULO_PERIODO[periodo]}
				</option>
			{/each}
		</select>
	</label>
	<label class="flex flex-col gap-1.5 text-sm text-slate-200">
		Tipo de projeto
		<select name="tipo" class={campo}>
			<option value="" selected={data.consulta.tipo === ''}>Todos</option>
			{#each data.tipos as tipo (tipo)}
				<option value={tipo} selected={data.consulta.tipo === tipo}>{tipo}</option>
			{/each}
		</select>
	</label>
	<label class="flex flex-col gap-1.5 text-sm text-slate-200">
		Complexidade
		<select name="complexidade" class={campo}>
			<option value="todas" selected={data.consulta.complexidade === 'todas'}>Todas</option>
			{#each complexidades as nivel (nivel)}
				<option value={nivel} selected={data.consulta.complexidade === nivel}>
					{ROTULO_COMPLEXIDADE[nivel]}
				</option>
			{/each}
		</select>
	</label>
	<div class="flex flex-wrap items-center gap-4 sm:col-span-2 xl:col-span-4">
		<button
			class="min-h-11 rounded-md bg-kxp-blue-500 px-5 font-semibold tracking-wide text-white uppercase hover:bg-kxp-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
			>Filtrar</button
		>
		{#if consultaAtiva}
			<a href={resolve('/admin/(painel)/leads')} class="text-sm">Limpar filtros</a>
		{/if}
	</div>
</form>

<div class="mt-4 flex flex-wrap gap-2" aria-label="Presença de contato e situação">
	{#each filtros as filtro (filtro.id)}
		{@const consulta = paramsDaConsulta(filtro.id)}
		<a
			href={consulta
				? resolve(`/admin/(painel)/leads?${consulta}`)
				: resolve('/admin/(painel)/leads')}
			aria-current={data.consulta.situacao === filtro.id ? 'true' : undefined}
			class="rounded-full border px-3 py-1.5 text-sm no-underline {data.consulta.situacao ===
			filtro.id
				? 'border-kxp-blue-500 bg-kxp-blue-500/20 text-white'
				: 'border-white/15 text-slate-300 hover:border-white/40 hover:text-white'}"
			>{filtro.rotulo}</a
		>
	{/each}
</div>

{#if form?.mensagem}
	<p role="alert" class="mt-4 text-sm text-amber-300">{form.mensagem}</p>
{/if}

{#if data.linhas.length === 0}
	<p class="mt-8 rounded-2xl border border-white/10 px-6 py-10 text-center text-slate-400">
		{consultaAtiva
			? 'Nada encontrado com esses filtros.'
			: 'Nenhuma simulação ainda. Elas aparecem quando alguém usa a calculadora.'}
	</p>
{:else}
	<div class="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-kxp-surface">
		<table class="w-full border-collapse">
			<thead>
				<tr class="border-b border-white/10">
					<th class={cabecalho}>Quando</th>
					<th class={cabecalho}>Projeto</th>
					<th class={cabecalho}>Faixa</th>
					<th class={cabecalho}>Contato</th>
					<th class={cabecalho}>Situação</th>
				</tr>
			</thead>
			<tbody>
				{#each data.linhas as linha (linha.id)}
					<tr class="border-b border-white/5 last:border-0">
						<td class="{celula} text-sm whitespace-nowrap text-slate-300">
							<div>{quando(linha.criadoEm)}</div>
							<a
								href={consultaAtual
									? resolve(`/admin/(painel)/leads/[id=uuid]?${consultaAtual}`, { id: linha.id })
									: resolve('/admin/(painel)/leads/[id=uuid]', { id: linha.id })}
								class="mt-1 block text-xs">{linha.protocolo}</a
							>
						</td>
						<td class="{celula} min-w-48">
							<div class="font-medium text-slate-100">{linha.tipo}</div>
							<a
								href={consultaAtual
									? resolve(`/admin/(painel)/leads/[id=uuid]?${consultaAtual}`, { id: linha.id })
									: resolve('/admin/(painel)/leads/[id=uuid]', { id: linha.id })}
								class="mt-1 block text-sm">Ver simulação</a
							>
							<div class="mt-1 text-sm text-slate-400">
								{linha.origem === 'llm' ? 'Pela descrição' : 'Escolha manual'} · {ROTULO_COMPLEXIDADE[
									linha.complexidade
								]}
								{#if linha.preliminar}· preliminar{/if}
							</div>
						</td>
						<td class="{celula} text-sm whitespace-nowrap text-slate-200">
							{formatarReais(linha.custoMinCentavos)} a {formatarReais(linha.custoMaxCentavos)}
							<div class="mt-1 text-slate-400">
								{linha.prazoMinSemanas} a {linha.prazoMaxSemanas} sem. · {formatarHoras(
									linha.horasTotais
								)}
							</div>
						</td>
						<td class="{celula} min-w-44 text-sm">
							{#if linha.lead}
								<div class="text-slate-100">{linha.lead.nome}</div>
								<a href="mailto:{linha.lead.email}" class="break-all">{linha.lead.email}</a>
								{#if linha.lead.empresa}
									<div class="text-slate-400">{linha.lead.empresa}</div>
								{/if}
								{#if linha.lead.telefone}
									<div class="text-slate-400">{linha.lead.telefone}</div>
								{/if}
							{:else}
								<span class="text-slate-400">Sem contato</span>
							{/if}
						</td>
						<td class={celula}>
							{#if linha.lead}
								<form
									method="post"
									action="?/status"
									use:enhance
									class="flex flex-wrap items-center gap-2"
								>
									<input type="hidden" name="id" value={linha.lead.id} />
									<select name="status" class={campo} aria-label="Situação de {linha.lead.nome}">
										{#each STATUS_LEAD as status (status)}
											<option value={status} selected={linha.lead.status === status}>
												{ROTULO_STATUS[status]}
											</option>
										{/each}
									</select>
									<button class="text-sm text-slate-300 hover:text-white">Salvar</button>
								</form>
							{:else}
								<span
									class="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-slate-400"
									>Sem contato</span
								>
							{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/if}
