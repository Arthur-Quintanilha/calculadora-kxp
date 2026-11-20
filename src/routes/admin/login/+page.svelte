<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<svelte:head><title>Entrar · Painel da calculadora</title></svelte:head>

<div class="flex min-h-screen items-center justify-center bg-kxp-charcoal-600 px-4">
	<form
		method="post"
		use:enhance
		class="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-white/10 bg-kxp-charcoal-500 p-9"
	>
		<div>
			<h1 class="text-2xl font-bold text-white">Painel da calculadora</h1>
			<p class="mt-1 text-slate-400">Acesso restrito ao time comercial da KXP.</p>
		</div>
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
		<label class="flex flex-col gap-1.5 text-sm font-normal text-slate-200">
			Senha
			<input
				name="senha"
				type="password"
				autocomplete="current-password"
				required
				class="rounded-lg border-white/20 bg-kxp-ink text-slate-100 focus:border-kxp-blue-400 focus:ring-kxp-blue-400"
			/>
		</label>
		{#if form?.mensagem}
			<p role="alert" class="text-sm text-amber-300">{form.mensagem}</p>
		{/if}
		<button
			class="min-h-12 rounded-md bg-kxp-blue-500 font-semibold tracking-wide text-white uppercase hover:bg-kxp-blue-600"
			>Entrar</button
		>
	</form>
</div>
