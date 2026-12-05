<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { ROTULO_COMPLEXIDADE } from '#lib/complexidade.ts';
	import { formatarHoras, formatarReais } from '#lib/formatacao.ts';
	import { ROTULO_STATUS, STATUS_LEAD, type FiltroPainel, type StatusLead } from '#lib/leads.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const rota = resolve('/admin/(painel)/leads');
	const cabecalho = 'px-4 py-3 text-left text-sm font-medium text-slate-400';
	const celula = 'px-4 py-3.5 align-top';
	const campo =
		'rounded-lg border-white/20 bg-kxp-ink text-sm text-slate-100 focus:border-kxp-blue-400 focus:ring-kxp-blue-400';

	const filtros: { id: FiltroPainel; rotulo: string }[] = [
		{ id: 'todas', rotulo: 'Todas' },
		{ id: 'sem_contato', rotulo: 'Sem contato' },
		...STATUS_LEAD.map((status) => ({ id: status, rotulo: ROTULO_STATUS[status] }))
	];

	const quando = (iso: string) =>
		new Date(iso).toLocaleString('pt-BR', {
			dateStyle: 'short',
			timeStyle: 'short',
			timeZone: 'America/Sao_Paulo'
		});

	const hrefFiltro = (id: FiltroPainel) => (id === 'todas' ? rota : `${rota}?situacao=${id}`);
	const hrefLinha = (id: string) => {
		const params = new URLSearchParams();
		if (data.filtro !== 'todas') params.set('situacao', data.filtro);
		params.set('id', id);
		return `${rota}?${params}`;
	};

	const corStatus: Record<StatusLead, string> = {
		novo: 'bg-kxp-blue-500/15 text-kxp-blue-400',
		em_contato: 'bg-amber-500/15 text-amber-200',
		proposta_enviada: 'bg-white/10 text-slate-200',
		ganho: 'bg-green-500/15 text-green-300',
		perdido: 'bg-white/10 text-slate-400'
	};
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

<div class="mt-6 flex flex-wrap gap-2" aria-label="Filtrar">
	{#each filtros as filtro (filtro.id)}
		<a
			href={hrefFiltro(filtro.id)}
			aria-current={data.filtro === filtro.id ? 'true' : undefined}
			class="rounded-full border px-3 py-1.5 text-sm no-underline {data.filtro === filtro.id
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
		{data.filtro === 'todas'
			? 'Nenhuma simulação ainda. Elas aparecem quando alguém usa a calculadora.'
			: 'Nada nesta situação.'}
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
							<a href={hrefLinha(linha.id)} class="text-slate-200">
								{quando(linha.criadoEm)}
							</a>
							<div class="mt-1 text-xs text-slate-400">{linha.protocolo}</div>
						</td>
						<td class="{celula} min-w-48">
							<div class="font-medium text-slate-100">{linha.tipo}</div>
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

{#if data.detalhe}
	<section class="mt-6 rounded-2xl border border-white/10 p-6">
		<div class="flex flex-wrap items-baseline justify-between gap-3">
			<h2 class="text-xl font-semibold text-white normal-case">
				{data.detalhe.protocolo} · {data.detalhe.tipo}
			</h2>
			<a href={hrefFiltro(data.filtro)} class="text-sm">Fechar</a>
		</div>
		{#if data.detalhe.descricao}
			<p class="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">{data.detalhe.descricao}</p>
		{/if}
		<ul class="mt-4 flex flex-wrap gap-2">
			{#each data.detalhe.itens as item (item.nome)}
				<li class="rounded-full border border-white/15 px-3 py-1.5 text-sm text-slate-200">
					{item.nome} · {formatarHoras(item.horas)}
				</li>
			{/each}
		</ul>
		{#if data.detalhe.lead}
			<p class="mt-4 text-sm text-slate-300">
				<span
					class="rounded-full px-2.5 py-1 text-xs font-medium {corStatus[data.detalhe.lead.status]}"
				>
					{ROTULO_STATUS[data.detalhe.lead.status]}
				</span>
			</p>
		{/if}
	</section>
{/if}
