<script lang="ts">
	import { resolve } from '$app/paths';
	import logo from '#lib/assets/kxp-logo.svg';

	const links = [
		['SOLUÇÕES', 'https://kxptech.com/solucoes'],
		['IA', 'https://kxptech.com/ia'],
		['LAB', 'https://kxptech.com/kxp-lab'],
		['NEXUS', 'https://kxptech.com/kxp-nexus'],
		['PORTFÓLIO', 'https://kxptech.com/portfolio'],
		['SOBRE', 'https://kxptech.com/empresa']
	] as const;
</script>

<header class="border-b border-white/10 bg-kxp-charcoal-600">
	<div
		class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8"
	>
		<a href={resolve('/')} aria-label="Calculadora KXP — início"
			><img src={logo} alt="KXP Tech" class="h-6 w-auto" /></a
		>
		<nav
			aria-label="Site da KXP"
			class="hidden flex-wrap items-center gap-7 font-display text-sm font-medium tracking-wide lg:flex"
		>
			{#each links as [rotulo, href] (href)}
				<a {href} class="text-slate-300 no-underline hover:text-white" rel="external">{rotulo}</a>
			{/each}
			<a
				href="https://kxptech.com/contato"
				rel="external"
				class="rounded-md border border-kxp-blue-500 px-4 py-2.5 text-white no-underline hover:bg-kxp-blue-500"
				>AGENDAR CHAMADA</a
			>
		</nav>
	</div>
</header>
