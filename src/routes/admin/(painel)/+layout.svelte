<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	const links = [
		{ href: resolve('/admin/(painel)/leads'), rotulo: 'Leads e simulações' },
		{ href: resolve('/admin/(painel)/catalogo'), rotulo: 'Catálogo' },
		{ href: resolve('/admin/(painel)/regras'), rotulo: 'Regras de preço' },
		{ href: resolve('/admin/(painel)/relatorios'), rotulo: 'Relatórios' }
	];
</script>

<div class="flex min-h-screen flex-wrap bg-kxp-charcoal-600">
	<aside class="flex w-full flex-col gap-6 border-r border-white/10 bg-[#11161d] p-4 md:w-64">
		<span class="font-display text-lg font-bold text-white">KXP · Painel</span>
		<nav aria-label="Painel" class="flex flex-col gap-1">
			{#each links as link (link.href)}
				<a
					href={link.href}
					aria-current={page.url.pathname.startsWith(link.href) ? 'page' : undefined}
					class="rounded-lg px-3 py-3 text-slate-300 no-underline hover:bg-white/5 aria-[current=page]:bg-kxp-blue-500/20 aria-[current=page]:font-medium aria-[current=page]:text-white"
					>{link.rotulo}</a
				>
			{/each}
		</nav>
		<form method="post" action="/admin/sair" class="mt-auto border-t border-white/10 pt-4 text-sm">
			<p class="text-slate-200">{data.user.nome}</p>
			<button class="mt-1 font-sans text-slate-400 hover:text-white">Sair</button>
		</form>
	</aside>
	<main class="min-w-0 flex-1 p-8">{@render children()}</main>
</div>
