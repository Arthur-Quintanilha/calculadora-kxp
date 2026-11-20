<script lang="ts">
	import { resolve } from '$app/paths';
	import PaginaSite from '#lib/components/PaginaSite.svelte';
	import Etapas from '#lib/components/Etapas.svelte';
	import SeletorItens from '#lib/components/SeletorItens.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Revise os itens · Calculadora KXP</title></svelte:head>

<PaginaSite largura="max-w-6xl">
	<Etapas atual={2} />
	<div class="flex flex-col gap-3">
		<h1 class="text-4xl font-bold text-white">Confira o que entendemos</h1>
		<p class="max-w-3xl text-lg text-slate-300">
			Marcamos as funcionalidades que aparecem na sua descrição. Tire ou adicione o que quiser antes
			de calcular.
		</p>
	</div>

	<div
		class="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-white/10 bg-kxp-surface px-5.5 py-4.5"
	>
		<p class="flex-[1_1_400px] leading-relaxed text-slate-300">
			<span class="mb-1 block text-xs font-medium tracking-widest text-slate-400"
				>VOCÊ DESCREVEU</span
			>“{data.rascunho.descricao}”
		</p>
		<a href={resolve('/')} class="text-sm whitespace-nowrap">Editar descrição</a>
	</div>

	<SeletorItens
		tipos={data.tipos}
		funcionalidades={data.funcionalidades}
		origem="llm"
		tipoInicial={data.rascunho.tipoProjetoId}
		selecionadasIniciais={data.rascunho.funcionalidadeIds}
		sugeridas={data.rascunho.funcionalidadeIds}
		complexidadeSugerida={data.rascunho.complexidade}
		justificativaLlm={data.rascunho.justificativa}
		erro={form?.erro}
	/>
</PaginaSite>
