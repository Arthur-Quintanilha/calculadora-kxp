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

	let menuAberto = $state(false);
	let botaoMenu: HTMLButtonElement | undefined = $state();

	function fecharComEsc(evento: KeyboardEvent) {
		if (evento.key !== 'Escape' || !menuAberto) return;
		menuAberto = false;
		botaoMenu?.focus();
	}
</script>

<svelte:window onkeydown={fecharComEsc} />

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
		<button
			bind:this={botaoMenu}
			type="button"
			class="grid size-10 place-items-center rounded-md text-slate-300 hover:bg-white/5 hover:text-white lg:hidden"
			aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
			aria-expanded={menuAberto}
			aria-controls="menu-mobile"
			onclick={() => (menuAberto = !menuAberto)}
		>
			<svg
				width="22"
				height="22"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				aria-hidden="true"
			>
				{#if menuAberto}
					<path d="M6 6l12 12M18 6L6 18" />
				{:else}
					<path d="M4 7h16M4 12h16M4 17h16" />
				{/if}
			</svg>
		</button>
		<nav
			id="menu-mobile"
			aria-label="Site da KXP"
			class="w-full flex-col gap-1 border-t border-white/10 pt-3 font-display text-sm font-medium tracking-wide lg:hidden {menuAberto
				? 'flex'
				: 'hidden'}"
		>
			{#each links as [rotulo, href] (href)}
				<a
					{href}
					class="rounded-md px-3 py-3 text-slate-300 no-underline hover:bg-white/5 hover:text-white"
					rel="external">{rotulo}</a
				>
			{/each}
			<a
				href="https://kxptech.com/contato"
				rel="external"
				class="mt-2 rounded-md border border-kxp-blue-500 px-4 py-3 text-center text-white no-underline hover:bg-kxp-blue-500"
				>AGENDAR CHAMADA</a
			>
		</nav>
	</div>
</header>
