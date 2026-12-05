<script lang="ts">
	import { resolve } from '$app/paths';
	import logo from '#lib/assets/kxp-logo.svg';
</script>

<header class="sticky top-0 z-20 border-b border-white/10 bg-kxp-charcoal-600">
	<div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
		<a
			href={resolve('/')}
			class="flex min-w-0 items-center gap-3 rounded-sm no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kxp-blue-400"
		>
			<img src={logo} alt="KXP Tech" class="h-6 w-auto" />
			<span class="hidden h-5 w-px shrink-0 bg-white/15 sm:block" aria-hidden="true"></span>
			<span
				class="sr-only truncate font-display text-sm font-semibold tracking-wide text-slate-200 sm:not-sr-only"
				>Calculadora</span
			>
		</a>
		<nav aria-label="Atalhos" class="flex shrink-0 items-center gap-4 sm:gap-5">
			<a
				href={resolve('/admin/(painel)/leads')}
				class="inline-flex min-h-11 items-center rounded-sm px-1 text-sm text-slate-300 no-underline hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kxp-blue-400"
				>Painel</a
			>
			<a
				href="https://kxptech.com"
				rel="external"
				class="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-sm px-1 text-sm text-slate-300 no-underline hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kxp-blue-400"
			>
				Site da KXP
				<svg
					aria-hidden="true"
					width="14"
					height="14"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<path d="M7 17 17 7" />
					<path d="M9 7h8v8" />
				</svg>
			</a>
		</nav>
	</div>
</header>
