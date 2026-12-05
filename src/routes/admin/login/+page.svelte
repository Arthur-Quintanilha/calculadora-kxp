<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { enhance } from '$app/forms';
	import CampoSenha from '#lib/components/CampoSenha.svelte';
	import CartaoAcesso from '#lib/components/CartaoAcesso.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
	const redefinida = $derived(page.url.searchParams.get('redefinida') === '1');
</script>

<svelte:head><title>Entrar · Calculadora KXP</title></svelte:head>

<CartaoAcesso titulo="Entrar">
	<form method="post" use:enhance class="flex flex-col gap-5">
		<label class="flex flex-col gap-1.5 text-sm font-normal text-slate-200">
			E-mail
			<input
				name="email"
				type="email"
				autocomplete="username"
				required
				value={form?.email ?? ''}
				class="rounded-lg border-white/20 bg-kxp-ink text-slate-100 focus:border-kxp-blue-400 focus:ring-kxp-blue-400"
			/>
		</label>
		<div class="flex flex-col gap-1.5">
			<div class="flex items-baseline justify-between gap-3">
				<label for="senha" class="text-sm font-normal text-slate-200">Senha</label>
				<a href={resolve('/admin/esqueci')} class="text-sm">Esqueci minha senha</a>
			</div>
			<CampoSenha id="senha" name="senha" autocomplete="current-password" />
		</div>
		{#if redefinida}
			<p class="text-sm text-slate-300">Senha redefinida. Entre com a nova senha.</p>
		{/if}
		{#if form?.mensagem}
			<p role="alert" class="text-sm text-amber-300">{form.mensagem}</p>
		{/if}
		<button
			class="min-h-12 rounded-md bg-kxp-blue-500 font-semibold tracking-wide text-white uppercase hover:bg-kxp-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
			>Entrar</button
		>
		<a href={resolve('/')} class="text-center text-sm">Voltar à calculadora</a>
	</form>
</CartaoAcesso>
