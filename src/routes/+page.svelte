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
		<h1 class="text-4xl leading-tight font-bold text-white md:text-5xl">
			Quanto custa criar o seu software?
		</h1>
		<p class="max-w-2xl text-lg leading-relaxed text-slate-300">
			Conte com as suas palavras o que você precisa. A gente traduz em funcionalidades e mostra uma
			faixa de custo e prazo na hora, sem cadastro.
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
				<label for="descricao" class="font-display text-xl font-semibold text-white"
					>Descreva seu projeto</label
				>
				<span class="text-sm {valida || total === 0 ? 'text-slate-400' : 'text-amber-300'}"
					>{total.toLocaleString('pt-BR')} / 1.000 caracteres</span
				>
			</div>
			<textarea
				id="descricao"
				name="descricao"
				rows="7"
				maxlength="1000"
				required
				bind:value={descricao}
				placeholder="Ex.: Quero um aplicativo para os clientes da minha barbearia agendarem horário e pagarem pelo celular. Também preciso de um painel para ver a agenda do dia."
				class="w-full resize-y rounded-xl border-white/15 bg-kxp-ink p-4 text-base leading-relaxed font-light text-slate-100 placeholder:text-slate-500 focus:border-kxp-blue-400 focus:ring-kxp-blue-400"
			></textarea>

			<div class="flex flex-wrap items-center gap-2.5">
				<span class="text-sm text-slate-400">Sem ideia de por onde começar? Use um exemplo:</span>
				{#each Object.entries(exemplos) as [rotulo, texto] (rotulo)}
					<button
						type="button"
						onclick={() => (descricao = texto)}
						class="min-h-11 rounded-full border border-white/15 bg-white/5 px-4 font-sans text-sm text-slate-200 hover:border-white/35"
						>{rotulo}</button
					>
				{/each}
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

			<div class="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
				{#if PUBLIC_TURNSTILE_SITE_KEY}
					<div
						class="cf-turnstile"
						data-sitekey={PUBLIC_TURNSTILE_SITE_KEY}
						data-theme="dark"
					></div>
				{:else}
					<span></span>
				{/if}
				<div class="flex flex-wrap items-center gap-5">
					<a href={resolve('/simular/manual')}>Prefiro escolher manualmente</a>
					<button
						disabled={!valida}
						class="min-h-12 rounded-md bg-kxp-blue-500 px-7 font-semibold tracking-wide text-white uppercase hover:bg-kxp-blue-600 disabled:cursor-not-allowed disabled:bg-kxp-charcoal-400 disabled:text-slate-400"
					>
						{valida ? 'Gerar estimativa' : 'Escreva pelo menos 30 caracteres'}
					</button>
				</div>
			</div>
		</form>
	{/if}

	<section
		aria-label="Como funciona"
		class="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5"
	>
		{#each [['01', 'Você descreve', 'Do seu jeito, sem precisar saber termos técnicos.'], ['02', 'Você confere os itens', 'A IA sugere as funcionalidades; você tira ou adiciona o que quiser.'], ['03', 'Você recebe a faixa', 'Custo e prazo calculados pela tabela de preços da KXP, não pela IA.']] as [n, titulo, texto] (n)}
			<div class="flex flex-col gap-2.5 rounded-xl border border-white/10 p-6">
				<span class="font-display text-3xl font-bold text-kxp-blue-400">{n}</span>
				<h2 class="text-lg font-semibold text-white normal-case">{titulo}</h2>
				<p class="text-slate-400">{texto}</p>
			</div>
		{/each}
	</section>
</PaginaSite>
