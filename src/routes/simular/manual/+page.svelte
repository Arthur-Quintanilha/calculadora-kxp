<script lang="ts">
	import { resolve } from '$app/paths';
	import PaginaSite from '#lib/components/PaginaSite.svelte';
	import Etapas from '#lib/components/Etapas.svelte';
	import SeletorItens from '#lib/components/SeletorItens.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Monte o seu projeto · Calculadora KXP</title></svelte:head>

<PaginaSite largura="max-w-6xl">
	<Etapas atual={2} />
	{#if data.aviso}
		<div
			role="status"
			class="flex items-start gap-3.5 rounded-xl border border-amber-500/45 bg-amber-500/10 px-5 py-4 text-amber-200"
		>
			<svg
				aria-hidden="true"
				class="mt-0.5 flex-none"
				width="22"
				height="22"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg
			>
			<p>
				{data.aviso} Escolha você mesmo o tipo de projeto e as funcionalidades; o cálculo é o mesmo.
				<a href={resolve('/')} class="text-amber-200">Tentar a descrição de novo</a>
			</p>
		</div>
	{/if}
	<div class="flex flex-col gap-3">
		<h1 class="text-4xl font-bold text-white">Monte o seu projeto</h1>
		<p class="text-lg text-slate-300">
			Marque o que o seu software precisa ter. Você pode mudar tudo depois.
		</p>
	</div>
	<SeletorItens
		tipos={data.tipos}
		funcionalidades={data.funcionalidades}
		origem="manual"
		erro={form?.erro}
	/>
</PaginaSite>
