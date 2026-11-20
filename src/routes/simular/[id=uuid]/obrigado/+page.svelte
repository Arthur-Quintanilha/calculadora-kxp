<script lang="ts">
	import { resolve } from '$app/paths';
	import PaginaSite from '#lib/components/PaginaSite.svelte';
	import { formatarReais, protocolo } from '#lib/formatacao.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>Pedido recebido · Calculadora KXP</title></svelte:head>

<PaginaSite largura="max-w-3xl">
	<div class="flex flex-col items-center gap-8 pt-8 text-center">
		<span
			class="grid size-18 place-items-center rounded-full border-2 border-green-600 bg-green-600/20"
		>
			<svg
				aria-hidden="true"
				width="34"
				height="34"
				viewBox="0 0 24 24"
				fill="none"
				stroke="#4ade80"
				stroke-width="2.5"
				><path d="M5 12l5 5L20 7" stroke-linecap="round" stroke-linejoin="round" /></svg
			>
		</span>
		<div class="flex flex-col gap-3.5">
			<h1 class="text-4xl font-bold text-white">Pedido recebido, {data.nome}</h1>
			<p class="text-lg leading-relaxed text-slate-300">
				Um especialista da KXP vai responder em {data.email} com o orçamento detalhado.
			</p>
		</div>

		<div class="w-full rounded-2xl border border-white/10 bg-kxp-surface px-7 py-6 text-left">
			<h2 class="mb-3.5 text-base font-semibold text-white">Resumo da sua simulação</h2>
			<dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5">
				<dt class="text-slate-400">Projeto</dt>
				<dd class="text-slate-200">{data.tipo} · {data.quantidade} funcionalidades</dd>
				<dt class="text-slate-400">Investimento</dt>
				<dd class="text-slate-200">
					{formatarReais(data.custoMin)} a {formatarReais(data.custoMax)}
				</dd>
				<dt class="text-slate-400">Prazo</dt>
				<dd class="text-slate-200">{data.prazoMin} a {data.prazoMax} semanas</dd>
				<dt class="text-slate-400">Protocolo</dt>
				<dd class="text-slate-200">{protocolo(data.id)}</dd>
			</dl>
		</div>

		<div class="flex flex-wrap justify-center gap-4">
			<a
				href="https://kxptech.com/portfolio"
				rel="external"
				class="inline-flex min-h-12 items-center rounded-md bg-kxp-blue-500 px-7 font-display font-semibold tracking-wide text-white no-underline hover:bg-kxp-blue-600"
				>CONHECER NOSSOS CASES</a
			>
			<a
				href={resolve('/')}
				class="inline-flex min-h-12 items-center rounded-md border border-white/30 px-7 font-display font-semibold tracking-wide text-white no-underline hover:border-white/60"
				>NOVA SIMULAÇÃO</a
			>
		</div>
	</div>
</PaginaSite>
