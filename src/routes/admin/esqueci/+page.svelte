<script lang="ts">
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import CartaoAcesso from '#lib/components/CartaoAcesso.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<svelte:head><title>Esqueci minha senha · Calculadora KXP</title></svelte:head>

<CartaoAcesso titulo="Esqueci minha senha">
	{#if form?.enviado}
		<p class="text-sm leading-relaxed text-slate-300">
			{#if form.porEmail}
				Se esse e-mail for de um administrador, enviamos o link para escolher uma nova senha. Ele
				vale por 1 hora.
			{:else}
				Se esse e-mail for de um administrador, o link foi gerado e vale por 1 hora. Ele aparece no
				log do servidor — ainda não há chave da Resend configurada.
			{/if}
		</p>
		<a href={resolve('/admin/login')} class="text-center text-sm">Voltar ao login</a>
	{:else}
		<form method="post" use:enhance class="flex flex-col gap-5">
			<p class="text-sm leading-relaxed text-slate-300">
				Informe o e-mail do administrador. O link de redefinição vale por 1 hora.
			</p>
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
			{#if form?.mensagem}
				<p role="alert" class="text-sm text-amber-300">{form.mensagem}</p>
			{/if}
			<button
				class="min-h-12 rounded-md bg-kxp-blue-500 font-semibold tracking-wide text-white uppercase hover:bg-kxp-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
				>Gerar link</button
			>
			<a href={resolve('/admin/login')} class="text-center text-sm">Voltar ao login</a>
		</form>
	{/if}
</CartaoAcesso>
