<script lang="ts">
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import PaginaSite from '#lib/components/PaginaSite.svelte';
	import Etapas from '#lib/components/Etapas.svelte';
	import { ROTULO_COMPLEXIDADE } from '#lib/complexidade.ts';
	import { formatarHoras, formatarMultiplicador, formatarReais } from '#lib/formatacao.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const s = $derived(data.simulacao);
	const c = $derived(data.calculo);
	let aberto = $state(false);
	let enviando = $state(false);

	const campos = [
		{ nome: 'nome', rotulo: 'Nome', tipo: 'text', obrigatorio: true, auto: 'name' },
		{ nome: 'email', rotulo: 'E-mail', tipo: 'email', obrigatorio: true, auto: 'email' },
		{ nome: 'empresa', rotulo: 'Empresa', tipo: 'text', obrigatorio: false, auto: 'organization' },
		{ nome: 'telefone', rotulo: 'WhatsApp', tipo: 'tel', obrigatorio: false, auto: 'tel' }
	] as const;
</script>

<svelte:head><title>Sua estimativa · Calculadora KXP</title></svelte:head>

<PaginaSite largura="max-w-6xl">
	<Etapas atual={3} />
	<div class="flex flex-col items-center gap-3 text-center">
		<h1 class="text-4xl font-bold text-white">Sua estimativa</h1>
		<p class="text-lg text-slate-300">
			{s.tipo} com {c.itens.length}
			{c.itens.length === 1 ? 'funcionalidade' : 'funcionalidades'} · complexidade {ROTULO_COMPLEXIDADE[
				s.complexidade
			].toLowerCase()}
		</p>
	</div>

	{#if s.preliminar}
		<p
			role="status"
			class="rounded-xl border border-amber-500/45 bg-amber-500/10 px-5 py-4 text-amber-200"
		>
			Estimativa preliminar, sujeita a análise: você marcou “Outro”, então a KXP precisa entender
			melhor essa parte do projeto.
		</p>
	{/if}

	<div class="flex flex-wrap items-start gap-7">
		<section aria-label="Valores" class="flex min-w-0 flex-[999_1_600px] flex-col gap-5">
			<div class="overflow-hidden rounded-2xl border border-white/10 bg-kxp-surface">
				<div class="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))]">
					<div class="flex flex-col gap-2.5 border-white/10 p-8 sm:border-r">
						<span class="text-sm font-medium tracking-widest text-slate-400"
							>INVESTIMENTO ESTIMADO</span
						>
						<span class="font-display text-3xl leading-tight font-bold text-white">
							{formatarReais(s.custoMin)} <span class="font-normal text-slate-400">a</span>
							{formatarReais(s.custoMax)}
						</span>
						<span class="text-sm text-slate-400"
							>Valor central: {formatarReais(c.custoCentral)}</span
						>
					</div>
					<div class="flex flex-col gap-2.5 p-8">
						<span class="text-sm font-medium tracking-widest text-slate-400">PRAZO ESTIMADO</span>
						<span class="font-display text-3xl leading-tight font-bold text-white">
							{s.prazoMin} <span class="font-normal text-slate-400">a</span>
							{s.prazoMax} semanas
						</span>
						<span class="text-sm text-slate-400"
							>Cerca de {formatarHoras(Math.round((s.horasTotais * c.multPct) / 100))} de desenvolvimento</span
						>
					</div>
				</div>
				<div class="flex flex-wrap gap-2.5 border-t border-white/10 px-8 py-5">
					<span class="mr-1 self-center text-sm text-slate-400">Incluído:</span>
					{#each c.itens as item (item.nome)}
						<span class="rounded-full border border-white/15 px-3 py-1.5 text-sm text-slate-200"
							>{item.nome}</span
						>
					{/each}
				</div>
			</div>

			<div class="rounded-xl border border-white/10 bg-kxp-surface">
				<button
					type="button"
					aria-expanded={aberto}
					onclick={() => (aberto = !aberto)}
					class="flex min-h-14 w-full items-center justify-between gap-3 px-6 py-4 text-left font-semibold text-white"
				>
					Como chegamos nesse valor
					<svg
						aria-hidden="true"
						class="transition {aberto ? 'rotate-180' : ''}"
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2.5"
						stroke-linecap="round"><path d="M6 9l6 6 6-6" /></svg
					>
				</button>
				{#if aberto}
					<div class="flex flex-col gap-3.5 px-6 pb-5.5">
						<table class="w-full text-left">
							<thead
								><tr class="text-slate-400"
									><th scope="col" class="border-b border-white/10 py-2 font-medium">Item</th><th
										scope="col"
										class="border-b border-white/10 py-2 text-right font-medium">Horas</th
									></tr
								></thead
							>
							<tbody>
								{#each c.itens as item (item.nome)}
									<tr
										><td class="py-2 text-slate-200">{item.nome}</td><td
											class="py-2 text-right text-slate-200">{formatarHoras(item.horas)}</td
										></tr
									>
								{/each}
								<tr
									><td class="border-t border-white/10 py-2.5 font-medium text-white">Total</td><td
										class="border-t border-white/10 py-2.5 text-right font-medium text-white"
										>{formatarHoras(s.horasTotais)}</td
									></tr
								>
							</tbody>
						</table>
						<p class="rounded-lg bg-kxp-ink px-4 py-3.5 text-sm leading-relaxed text-slate-300">
							(custo base {formatarReais(c.custoBase)} + {formatarHoras(s.horasTotais)} × {formatarReais(
								c.valorHora
							)}) × {formatarMultiplicador(c.multPct)} de complexidade {ROTULO_COMPLEXIDADE[
								s.complexidade
							].toLowerCase()}
							= <strong class="font-medium text-white">{formatarReais(c.custoCentral)}</strong>. A
							faixa considera {c.margem}% para mais e para menos, arredondada de R$ 500 em R$ 500.
						</p>
					</div>
				{/if}
			</div>

			<p class="text-sm text-slate-400">
				* Estimativa preliminar, calculada pela tabela de preços vigente da KXP (versão {c.versao}).
				O valor final depende do levantamento de requisitos.
			</p>
			<div class="flex flex-wrap gap-5">
				<a href={resolve('/')}>Fazer outra simulação</a>
				<a href={resolve('/simular/manual')}>Montar manualmente</a>
			</div>
		</section>

		<aside aria-labelledby="lead-titulo" class="min-w-0 flex-[1_1_340px]">
			{#if s.temLead}
				<div class="flex flex-col gap-3 rounded-2xl border border-white/10 bg-kxp-surface p-7">
					<h2 id="lead-titulo" class="text-xl font-bold text-white">Orçamento já solicitado</h2>
					<p class="text-slate-300">Um especialista da KXP vai entrar em contato.</p>
				</div>
			{:else}
				<form
					method="post"
					action="?/lead"
					novalidate
					use:enhance={() => {
						enviando = true;
						return async ({ update }) => {
							await update({ reset: false });
							enviando = false;
						};
					}}
					class="flex flex-col gap-4 rounded-2xl border border-kxp-blue-500 bg-kxp-surface p-7"
				>
					<h2 id="lead-titulo" class="text-xl font-bold text-white">
						Receba o orçamento detalhado
					</h2>
					<p class="leading-relaxed text-slate-300">
						Um especialista da KXP revisa a sua simulação e envia o orçamento item a item.
					</p>
					{#each campos as campo (campo.nome)}
						{@const erro = form?.erros?.[campo.nome]}
						<label class="flex flex-col gap-1.5 text-sm font-normal text-slate-200">
							<span
								>{campo.rotulo}
								{#if campo.obrigatorio}*{:else}<span class="text-slate-400">(opcional)</span
									>{/if}</span
							>
							<input
								name={campo.nome}
								type={campo.tipo}
								autocomplete={campo.auto}
								required={campo.obrigatorio}
								value={form?.valores?.[campo.nome] ?? ''}
								aria-invalid={erro ? 'true' : undefined}
								class="min-h-11 rounded-lg border-white/20 bg-kxp-ink text-slate-100 focus:border-kxp-blue-400 focus:ring-kxp-blue-400 aria-invalid:border-amber-400"
							/>
							{#if erro}<span class="text-amber-300">{erro}</span>{/if}
						</label>
					{/each}
					<button
						disabled={enviando}
						class="min-h-12 rounded-md bg-kxp-blue-500 px-5 font-semibold tracking-wide text-white uppercase hover:bg-kxp-blue-600 disabled:opacity-60"
						>{enviando ? 'Enviando…' : 'Quero o orçamento'}</button
					>
					<p class="text-sm text-slate-400">Usamos o seu contato só para enviar o orçamento.</p>
				</form>
			{/if}
		</aside>
	</div>
</PaginaSite>
