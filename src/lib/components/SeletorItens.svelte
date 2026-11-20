<script lang="ts">
	import { enhance } from '$app/forms';
	import { SvelteSet } from 'svelte/reactivity';
	import {
		definirComplexidade,
		justificativaPadrao,
		ROTULO_COMPLEXIDADE,
		type Complexidade
	} from '#lib/complexidade.ts';

	interface Item {
		id: number;
		nome: string;
		descricao: string;
		ehOutro?: boolean;
	}

	let {
		tipos,
		funcionalidades,
		origem,
		tipoInicial,
		selecionadasIniciais = [],
		sugeridas = [],
		complexidadeSugerida,
		justificativaLlm,
		erro
	}: {
		tipos: Item[];
		funcionalidades: Item[];
		origem: 'llm' | 'manual';
		tipoInicial?: number;
		selecionadasIniciais?: number[];
		sugeridas?: number[];
		complexidadeSugerida?: Complexidade;
		justificativaLlm?: string;
		erro?: string;
	} = $props();

	// Estado local inicializado a partir das props (a página não as altera depois).
	// svelte-ignore state_referenced_locally
	let tipo = $state(tipoInicial ?? tipos[0]?.id);
	// svelte-ignore state_referenced_locally
	const marcadas = new SvelteSet(selecionadasIniciais);
	let enviando = $state(false);

	const idOutro = $derived(funcionalidades.find((f) => f.ehOutro)?.id);
	const temOutro = $derived(idOutro !== undefined && marcadas.has(idOutro));
	const complexidade = $derived(
		definirComplexidade({
			quantidade: marcadas.size,
			temOutro,
			sugestaoLlm: origem === 'llm' ? complexidadeSugerida : undefined
		})
	);
	const justificativa = $derived(
		!temOutro && origem === 'llm' && justificativaLlm
			? justificativaLlm
			: justificativaPadrao(complexidade, temOutro)
	);
	const nivel = $derived({ baixa: 1, media: 2, alta: 3 }[complexidade]);
	const corNivel = $derived(
		{ baixa: 'bg-green-600', media: 'bg-kxp-blue-400', alta: 'bg-amber-500' }[complexidade]
	);
	const nomeTipo = $derived(tipos.find((t) => t.id === tipo)?.nome ?? '—');

	function alternar(id: number) {
		if (marcadas.has(id)) marcadas.delete(id);
		else marcadas.add(id);
	}
</script>

<form
	method="post"
	action="?/calcular"
	class="flex flex-wrap items-start gap-7"
	use:enhance={() => {
		enviando = true;
		return async ({ update }) => {
			await update();
			enviando = false;
		};
	}}
>
	<input type="hidden" name="origem" value={origem} />
	<input type="hidden" name="tipoProjetoId" value={tipo} />
	{#if complexidadeSugerida}<input
			type="hidden"
			name="complexidadeSugerida"
			value={complexidadeSugerida}
		/>{/if}
	{#each [...marcadas] as id (id)}<input type="hidden" name="funcionalidadeIds" value={id} />{/each}

	<div class="flex min-w-0 flex-[999_1_600px] flex-col gap-7">
		<fieldset class="flex flex-col gap-3.5">
			<legend class="mb-3.5 font-display text-xl font-semibold text-white">Tipo de projeto</legend>
			<div class="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3">
				{#each tipos as t (t.id)}
					<button
						type="button"
						aria-pressed={tipo === t.id}
						onclick={() => (tipo = t.id)}
						class="flex min-h-22 flex-col gap-1.5 rounded-xl border p-4 text-left font-sans transition {tipo ===
						t.id
							? 'border-kxp-blue-400 bg-kxp-blue-500/20'
							: 'border-white/10 bg-white/[0.03] hover:border-white/30'}"
					>
						<span class="font-display font-semibold text-white">{t.nome}</span>
						<span class="text-sm text-slate-400">{t.descricao}</span>
					</button>
				{/each}
			</div>
		</fieldset>

		<fieldset class="flex flex-col gap-3">
			<legend class="mb-3 font-display text-xl font-semibold text-white">Funcionalidades</legend>
			{#each funcionalidades as f (f.id)}
				{@const on = marcadas.has(f.id)}
				<button
					type="button"
					role="checkbox"
					aria-checked={on}
					onclick={() => alternar(f.id)}
					class="flex min-h-14 w-full items-center gap-4 rounded-lg border px-4.5 py-3.5 text-left font-sans transition {on
						? 'border-kxp-blue-400/60 bg-kxp-blue-500/10'
						: 'border-white/10 bg-white/[0.02] hover:border-white/30'}"
				>
					<span
						aria-hidden="true"
						class="grid size-5.5 flex-none place-items-center rounded-md border-2 {on
							? 'border-kxp-blue-500 bg-kxp-blue-500'
							: 'border-white/35'}"
					>
						{#if on}<svg
								width="14"
								height="14"
								viewBox="0 0 24 24"
								fill="none"
								stroke="#fff"
								stroke-width="3.5"
								><path d="M5 12l5 5L20 7" stroke-linecap="round" stroke-linejoin="round" /></svg
							>{/if}
					</span>
					<span class="flex flex-1 flex-col gap-0.5">
						<span class="font-medium text-slate-100">{f.nome}</span>
						<span class="text-sm text-slate-400">{f.descricao}</span>
					</span>
					{#if sugeridas.includes(f.id)}
						<span
							class="rounded-full border border-kxp-blue-400/50 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-blue-300"
							>Identificado na descrição</span
						>
					{/if}
				</button>
			{/each}
		</fieldset>
	</div>

	<aside
		aria-label="Resumo"
		class="flex min-w-0 flex-[1_1_320px] flex-col gap-4 lg:sticky lg:top-6"
	>
		<div class="flex flex-col gap-4.5 rounded-2xl border border-white/10 bg-kxp-surface p-6">
			<h2 class="text-lg font-semibold text-white">Resumo</h2>
			<dl class="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2.5">
				<dt class="text-slate-400">Tipo</dt>
				<dd class="text-right font-medium text-white">{nomeTipo}</dd>
				<dt class="text-slate-400">Funcionalidades</dt>
				<dd class="text-right font-medium text-white">{marcadas.size}</dd>
			</dl>
			<div class="flex flex-col gap-2.5 border-t border-white/10 pt-4.5">
				<div class="flex items-center justify-between gap-3">
					<span class="text-slate-400">Complexidade</span>
					<span class="font-display text-sm font-bold tracking-wider text-white uppercase"
						>{ROTULO_COMPLEXIDADE[complexidade]}</span
					>
				</div>
				<div aria-hidden="true" class="grid grid-cols-3 gap-1">
					{#each [1, 2, 3] as n (n)}
						<span class="h-1.5 rounded {n <= nivel ? corNivel : 'bg-white/10'}"></span>
					{/each}
				</div>
				<p class="text-sm leading-relaxed text-slate-300">{justificativa}</p>
			</div>
			{#if erro}<p role="alert" class="text-sm text-amber-300">{erro}</p>{/if}
			<button
				disabled={marcadas.size === 0 || enviando}
				class="min-h-12 rounded-md bg-kxp-blue-500 px-5 font-semibold tracking-wide text-white uppercase hover:bg-kxp-blue-600 disabled:cursor-not-allowed disabled:bg-kxp-charcoal-400 disabled:text-slate-400"
			>
				{enviando
					? 'Calculando…'
					: marcadas.size === 0
						? 'Escolha uma funcionalidade'
						: 'Calcular estimativa'}
			</button>
			<p class="text-center text-sm text-slate-400">
				O valor vem da tabela de preços da KXP. A IA só organiza a sua descrição.
			</p>
		</div>
	</aside>
</form>
