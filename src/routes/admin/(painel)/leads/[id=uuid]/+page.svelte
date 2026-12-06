<script lang="ts">
	import { page } from '$app/state';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { ROTULO_COMPLEXIDADE } from '#lib/complexidade.ts';
	import { formatarHoras, formatarReais } from '#lib/formatacao.ts';
	import { ROTULO_STATUS, STATUS_LEAD } from '#lib/leads.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const rota = resolve('/admin/(painel)/leads');
	const campo =
		'rounded-lg border-white/20 bg-kxp-ink text-sm text-slate-100 focus:border-kxp-blue-400 focus:ring-kxp-blue-400';
	const detalhe = $derived(data.detalhe);
	const volta = $derived.by(() => {
		const situacao = page.url.searchParams.get('situacao');
		return situacao ? `${rota}?situacao=${situacao}` : rota;
	});
	const quando = (iso: string) =>
		new Date(iso).toLocaleString('pt-BR', {
			dateStyle: 'short',
			timeStyle: 'short',
			timeZone: 'America/Sao_Paulo'
		});
</script>

<svelte:head><title>{detalhe.protocolo} · Leads e simulações</title></svelte:head>

<a href={volta} class="text-sm">Voltar para leads e simulações</a>

<header class="mt-4 max-w-3xl">
	<h1 class="text-3xl font-bold text-balance text-white">{detalhe.protocolo}</h1>
	<p class="mt-3 text-slate-300">
		{quando(detalhe.criadoEm)} · {detalhe.tipo}
	</p>
</header>

<article class="mt-8 max-w-3xl">
	<section>
		<h2 class="text-lg font-semibold text-white">O que a pessoa escreveu</h2>
		{#if detalhe.descricao}
			<p class="mt-3 max-w-[65ch] text-base leading-relaxed whitespace-pre-wrap text-slate-100">
				{detalhe.descricao}
			</p>
		{:else}
			<p class="mt-3 max-w-[65ch] text-slate-300">
				Esta simulação foi montada pela escolha manual, sem um texto.
			</p>
		{/if}
	</section>

	<section class="mt-10 border-t border-white/10 pt-8">
		<h2 class="text-lg font-semibold text-white">Estimativa</h2>
		<dl class="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
			<div>
				<dt class="text-sm text-slate-400">Origem</dt>
				<dd class="text-slate-100">
					{detalhe.origem === 'llm' ? 'Pela descrição' : 'Escolha manual'}
				</dd>
			</div>
			<div>
				<dt class="text-sm text-slate-400">Complexidade</dt>
				<dd class="text-slate-100">
					{ROTULO_COMPLEXIDADE[detalhe.complexidade]}
					{#if detalhe.preliminar}
						<span class="text-slate-300">· preliminar</span>
					{/if}
				</dd>
			</div>
			<div>
				<dt class="text-sm text-slate-400">Faixa de preço</dt>
				<dd class="text-slate-100">
					{formatarReais(detalhe.custoMinCentavos)} a {formatarReais(detalhe.custoMaxCentavos)}
				</dd>
			</div>
			<div>
				<dt class="text-sm text-slate-400">Prazo</dt>
				<dd class="text-slate-100">
					{detalhe.prazoMinSemanas} a {detalhe.prazoMaxSemanas} semanas
				</dd>
			</div>
			<div>
				<dt class="text-sm text-slate-400">Horas</dt>
				<dd class="text-slate-100">{formatarHoras(detalhe.horasTotais)}</dd>
			</div>
			<div>
				<dt class="text-sm text-slate-400">Regra de preço</dt>
				<dd class="text-slate-100">Versão {detalhe.regraVersao}</dd>
			</div>
		</dl>
		{#if detalhe.justificativa}
			<p class="mt-4 max-w-[65ch] text-sm leading-relaxed text-slate-300">
				{detalhe.justificativa}
			</p>
		{/if}
	</section>

	<section class="mt-10 border-t border-white/10 pt-8">
		<h2 class="text-lg font-semibold text-white">Funcionalidades</h2>
		{#if detalhe.itens.length === 0}
			<p class="mt-3 text-slate-300">Nenhuma funcionalidade registrada.</p>
		{:else}
			<ul class="mt-4 divide-y divide-white/10">
				{#each detalhe.itens as item (item.nome)}
					<li class="flex flex-wrap items-baseline justify-between gap-2 py-3">
						<span class="text-slate-100">
							{item.nome}
							{#if item.sugeridaPelaLlm}
								<span class="ml-2 text-sm text-slate-400">sugerida pela descrição</span>
							{/if}
						</span>
						<span class="text-sm text-slate-300">{formatarHoras(item.horas)}</span>
					</li>
				{/each}
			</ul>
		{/if}
	</section>

	<section class="mt-10 border-t border-white/10 pt-8">
		<h2 class="text-lg font-semibold text-white">Contato</h2>
		{#if detalhe.lead}
			<dl class="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
				<div>
					<dt class="text-sm text-slate-400">Nome</dt>
					<dd class="text-slate-100">{detalhe.lead.nome}</dd>
				</div>
				<div>
					<dt class="text-sm text-slate-400">E-mail</dt>
					<dd><a href="mailto:{detalhe.lead.email}" class="break-all">{detalhe.lead.email}</a></dd>
				</div>
				<div>
					<dt class="text-sm text-slate-400">Empresa</dt>
					<dd class="text-slate-100">{detalhe.lead.empresa ?? 'Não informada'}</dd>
				</div>
				<div>
					<dt class="text-sm text-slate-400">Telefone</dt>
					<dd class="text-slate-100">
						{#if detalhe.lead.telefone}
							<a href="tel:{detalhe.lead.telefone}">{detalhe.lead.telefone}</a>
						{:else}
							Não informado
						{/if}
					</dd>
				</div>
				<div>
					<dt class="text-sm text-slate-400">Pedido em</dt>
					<dd class="text-slate-100">{quando(detalhe.lead.criadoEm)}</dd>
				</div>
			</dl>
			<form method="post" action="?/status" use:enhance class="mt-6 flex flex-wrap items-end gap-3">
				<label class="flex flex-col gap-1.5 text-sm text-slate-200">
					Situação
					<select name="status" class={campo}>
						{#each STATUS_LEAD as status (status)}
							<option value={status} selected={detalhe.lead.status === status}>
								{ROTULO_STATUS[status]}
							</option>
						{/each}
					</select>
				</label>
				<input type="hidden" name="id" value={detalhe.lead.id} />
				<button
					class="min-h-11 rounded-md bg-kxp-blue-500 px-5 font-semibold tracking-wide text-white uppercase hover:bg-kxp-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
					>Salvar situação</button
				>
			</form>
			{#if form?.mensagem}
				<p role="alert" class="mt-3 text-sm text-amber-300">{form.mensagem}</p>
			{/if}
		{:else}
			<p class="mt-3 text-slate-300">Ninguém pediu contato nesta simulação.</p>
		{/if}
	</section>
</article>
