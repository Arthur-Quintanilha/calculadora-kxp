<script lang="ts">
	import type { Snippet } from 'svelte';
	import SiteHeader from './SiteHeader.svelte';
	import SiteFooter from './SiteFooter.svelte';

	let { children, largura = 'max-w-5xl' }: { children: Snippet; largura?: string } = $props();
</script>

<div class="flex min-h-screen flex-col bg-kxp-charcoal-500">
	<SiteHeader />
	<main class="mx-auto flex w-full {largura} flex-1 flex-col gap-8 px-4 pt-12 pb-18 sm:px-6">
		{@render children()}
	</main>
	<SiteFooter />
</div>
