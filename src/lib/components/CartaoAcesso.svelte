<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import logo from '#lib/assets/kxp-logo.svg';

	let { titulo, children }: { titulo: string; children: Snippet } = $props();
</script>

<div class="flex min-h-screen flex-col items-center justify-center bg-kxp-charcoal-500 px-4 py-10">
	<div
		class="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-white/10 bg-kxp-surface p-8 sm:p-9"
	>
		<a
			href={resolve('/')}
			aria-label="Calculadora KXP, início"
			class="self-start rounded-sm no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kxp-blue-400"
		>
			<img src={logo} alt="KXP Tech" class="h-6 w-auto" />
		</a>
		<h1 class="text-3xl leading-none font-bold text-white">{titulo}</h1>
		{@render children()}
	</div>
	<p class="mt-6 text-sm text-slate-400">Projeto acadêmico · CSI606, UFOP</p>
</div>
