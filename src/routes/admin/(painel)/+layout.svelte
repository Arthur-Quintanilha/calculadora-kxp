<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import logo from '#lib/assets/kxp-marca.svg';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	const links = [
		{ href: resolve('/admin/(painel)/leads'), rotulo: 'Leads e simulações' },
		{ href: resolve('/admin/(painel)/catalogo'), rotulo: 'Catálogo' },
		{ href: resolve('/admin/(painel)/regras'), rotulo: 'Regras de preço' },
		{ href: resolve('/admin/(painel)/relatorios'), rotulo: 'Relatórios' }
	];
	const perfil = resolve('/admin/(painel)/perfil');
	const administradores = resolve('/admin/(painel)/administradores');
	const item =
		'rounded-lg px-3 py-3 text-slate-300 no-underline hover:bg-white/5 aria-[current=page]:bg-kxp-blue-500/20 aria-[current=page]:font-medium aria-[current=page]:text-white';
	const inicial = $derived(data.user.nome.trim().charAt(0).toUpperCase() || 'A');
</script>

<div class="flex min-h-dvh flex-col bg-kxp-charcoal-600 md:flex-row">
	<aside
		class="flex w-full shrink-0 flex-col gap-6 overflow-y-auto border-b border-white/10 bg-[#11161d] p-4 md:sticky md:top-0 md:h-dvh md:w-64 md:border-r md:border-b-0"
	>
		<a href={resolve('/admin/(painel)/leads')} class="px-3 no-underline">
			<img src={logo} alt="KXP" class="h-7 w-auto" />
		</a>
		<nav aria-label="Painel" class="flex flex-col gap-1">
			{#each links as link (link.href)}
				<a
					href={link.href}
					aria-current={page.url.pathname.startsWith(link.href) ? 'page' : undefined}
					class={item}>{link.rotulo}</a
				>
			{/each}
		</nav>
		<nav aria-label="Acesso" class="mt-auto flex flex-col gap-1">
			<a
				href={administradores}
				aria-current={page.url.pathname.startsWith(administradores) ? 'page' : undefined}
				class={item}>Administradores</a
			>
		</nav>
	</aside>

	<div class="flex min-w-0 flex-1 flex-col">
		<header class="sticky top-0 z-20 border-b border-white/10 bg-[#11161d]">
			<div class="flex items-center justify-end px-4 py-3 md:px-6">
				<details class="relative">
					<summary
						class="flex cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-200 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kxp-blue-400 [&::-webkit-details-marker]:hidden"
					>
						<span
							aria-hidden="true"
							class="grid size-8 place-items-center rounded-full bg-kxp-blue-500/20 font-display text-sm font-bold text-white"
							>{inicial}</span
						>
						<span class="max-w-40 truncate">{data.user.nome}</span>
						<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none">
							<path
								d="M6 9l6 6 6-6"
								stroke="currentColor"
								stroke-width="1.8"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
						</svg>
					</summary>
					<div
						class="absolute right-0 z-30 mt-2 w-60 rounded-xl border border-white/10 bg-[#11161d] p-1 shadow-lg shadow-black/40"
					>
						<p class="px-3 py-2 text-xs break-all text-slate-400">{data.user.email}</p>
						<a
							href={perfil}
							aria-current={page.url.pathname === perfil ? 'page' : undefined}
							class="block rounded-lg px-3 py-2 text-sm text-slate-200 no-underline hover:bg-white/5 hover:text-white aria-[current=page]:bg-kxp-blue-500/20"
							>Perfil</a
						>
						<form method="post" action="/admin/sair">
							<button
								class="w-full rounded-lg px-3 py-2 text-left font-sans text-sm font-normal text-slate-300 normal-case hover:bg-white/5 hover:text-white"
								>Sair</button
							>
						</form>
					</div>
				</details>
			</div>
		</header>
		<main class="min-w-0 flex-1 p-4 md:p-8">{@render children()}</main>
	</div>
</div>
