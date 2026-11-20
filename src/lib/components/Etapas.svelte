<script lang="ts">
	let { atual }: { atual: 1 | 2 | 3 } = $props();
	const etapas = ['Descreva', 'Revise', 'Estimativa'];
</script>

<ol aria-label="Etapas" class="flex flex-wrap items-center justify-center gap-3 text-sm">
	{#each etapas as rotulo, i (rotulo)}
		{@const n = i + 1}
		{#if i > 0}<li aria-hidden="true" class="h-px w-10 bg-white/20"></li>{/if}
		<li
			class="flex items-center gap-2 {n === atual ? 'font-medium text-white' : 'text-slate-400'}"
			aria-current={n === atual ? 'step' : undefined}
		>
			{#if n < atual}
				<span class="grid size-6 place-items-center rounded-full bg-green-600" aria-hidden="true">
					<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"
						><path d="M5 12l5 5L20 7" stroke-linecap="round" stroke-linejoin="round" /></svg
					>
				</span>
			{:else}
				<span
					class="grid size-6 place-items-center rounded-full font-display text-xs font-bold {n ===
					atual
						? 'bg-kxp-blue-500 text-white'
						: 'border border-white/25'}">{n}</span
				>
			{/if}
			{rotulo}
		</li>
	{/each}
</ol>
