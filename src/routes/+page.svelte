<script lang="ts">
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { PUBLIC_TURNSTILE_SITE_KEY } from '$app/env/public';
	import PaginaSite from '#lib/components/PaginaSite.svelte';
	import Etapas from '#lib/components/Etapas.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();

	const exemplos = {
		'App de agendamento para barbearia':
			'Quero um aplicativo para os clientes da minha barbearia agendarem horário e pagarem pelo celular. Também preciso de um painel para ver a agenda do dia e mandar lembrete antes do horário.',
		'Sistema de controle de estoque':
			'Preciso de um sistema web para controlar o estoque das minhas três lojas, com entrada e saída de produtos, alerta de estoque baixo e relatórios mensais.',
		'Marketplace de serviços':
			'Quero uma plataforma onde clientes encontram eletricistas e encanadores da região, pedem orçamento, conversam pelo chat e pagam pelo próprio app.'
	};

	// svelte-ignore state_referenced_locally
	let descricao = $state(form?.descricao ?? '');
	let interpretando = $state(false);
	const total = $derived(descricao.trim().length);
	const valida = $derived(total >= 30 && total <= 1000);
</script>

<svelte:head>
	<title>Quanto custa criar o seu software? · Calculadora KXP</title>
	{#if PUBLIC_TURNSTILE_SITE_KEY}
		<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
	{/if}
</svelte:head>

<PaginaSite>
	<Etapas atual={1} />

	<div class="flex flex-col items-center gap-4 text-center">
		<h1 class="max-w-3xl text-4xl leading-tight font-bold text-balance text-white md:text-5xl">
			Quanto custa criar o seu software?
		</h1>
		<p class="max-w-2xl text-lg leading-relaxed text-slate-300">
			Conte com as suas palavras o que você precisa. A gente sugere as funcionalidades e mostra uma
			faixa de custo e prazo na hora, sem cadastro.
		</p>
		<p class="max-w-xl text-sm leading-relaxed text-slate-400">
			O valor sai da tabela de preços da KXP. Você revisa os itens antes de ver a estimativa.
		</p>
	</div>

	{#if interpretando}
		<section
			aria-live="polite"
			class="flex flex-col items-center gap-5 rounded-2xl border border-white/10 bg-kxp-surface px-8 py-14 text-center"
		>
			<span
				aria-hidden="true"
				class="size-14 animate-spin rounded-full border-4 border-white/10 border-t-kxp-blue-400"
			></span>
			<h2 class="text-2xl font-bold text-white">Entendendo o seu projeto</h2>
			<p class="max-w-lg text-slate-300">
				Estamos traduzindo a sua descrição em itens do nosso catálogo. Leva poucos segundos.
			</p>
		</section>
	{:else}
		<form
			method="post"
			action="?/interpretar"
			use:enhance={() => {
				interpretando = true;
				return async ({ update }) => {
					await update({ reset: false });
					interpretando = false;
				};
			}}
			class="flex flex-col gap-5 rounded-2xl border border-white/10 bg-kxp-surface p-6 sm:p-8"
		>
			<div class="flex flex-wrap items-baseline justify-between gap-2">
				<div class="flex flex-col gap-1">
					<label for="descricao" class="font-display text-xl font-semibold text-white"
						>Descreva seu projeto</label
					>
					<p id="minimo-descricao" class="text-sm text-slate-400">Mínimo de 30 caracteres</p>
				</div>
				<span
					id="limite-descricao"
					class="text-sm tabular-nums {total > 0 && !valida ? 'text-amber-300' : 'text-slate-400'}"
				>
					{#if total > 0 && total < 30}
						Faltam {(30 - total).toLocaleString('pt-BR')} caracteres
					{:else}
						{total.toLocaleString('pt-BR')} / 1.000
					{/if}
				</span>
			</div>
			<textarea
				id="descricao"
				name="descricao"
				rows="7"
				maxlength="1000"
				required
				aria-describedby="minimo-descricao limite-descricao"
				bind:value={descricao}
				placeholder="Ex.: Quero um aplicativo para os clientes da minha barbearia agendarem horário e pagarem pelo celular. Também preciso de um painel para ver a agenda do dia."
				class="w-full resize-y rounded-xl border-white/15 bg-kxp-ink p-4 text-base leading-relaxed font-light text-slate-100 placeholder:text-slate-400 focus:border-kxp-blue-400 focus:ring-kxp-blue-400"
			></textarea>

			<div class="flex flex-col gap-2.5">
				<p class="text-sm text-slate-400">Comece por um exemplo</p>
				<div class="flex flex-wrap gap-2">
					{#each Object.entries(exemplos) as [rotulo, texto] (rotulo)}
						<button
							type="button"
							onclick={() => (descricao = texto)}
							class="min-h-11 rounded-full border border-white/15 bg-white/5 px-4 font-sans text-sm text-slate-200 hover:border-kxp-blue-400 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kxp-blue-400"
							>{rotulo}</button
						>
					{/each}
				</div>
			</div>

			<p class="flex items-start gap-2.5 text-sm leading-relaxed text-slate-400">
				<svg
					aria-hidden="true"
					class="mt-0.5 flex-none"
					width="18"
					height="18"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					><rect x="4" y="10" width="16" height="11" rx="2" /><path
						d="M8 10V7a4 4 0 0 1 8 0v3"
					/></svg
				>
				Não inclua dados pessoais ou sensíveis (CPF, senhas, dados de clientes). Descreva só a ideia do
				software.
			</p>

			{#if form?.erro}<p role="alert" class="text-sm text-amber-300">{form.erro}</p>{/if}

			<div class="flex flex-wrap items-center justify-end gap-4 border-t border-white/10 pt-5">
				{#if PUBLIC_TURNSTILE_SITE_KEY}
					<div
						class="cf-turnstile mr-auto"
						data-sitekey={PUBLIC_TURNSTILE_SITE_KEY}
						data-theme="dark"
					></div>
				{/if}
				<div class="flex flex-wrap items-center justify-end gap-5">
					<a href={resolve('/simular/manual')}>Prefiro escolher manualmente</a>
					<button
						disabled={!valida}
						class="min-h-12 rounded-md bg-kxp-blue-500 px-7 font-semibold tracking-wide text-white uppercase hover:bg-kxp-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-kxp-charcoal-400 disabled:text-slate-400"
					>
						Gerar estimativa
					</button>
				</div>
			</div>
		</form>
	{/if}
</PaginaSite>
