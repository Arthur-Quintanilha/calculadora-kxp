<script lang="ts">
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import CampoSenha from '#lib/components/CampoSenha.svelte';
	import CartaoAcesso from '#lib/components/CartaoAcesso.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const token = $derived(form?.token || data.token);
	const linkInvalido = $derived(data.linkInvalido || !token);
</script>

<svelte:head><title>Nova senha · Calculadora KXP</title></svelte:head>

<CartaoAcesso titulo="Nova senha">
	{#if linkInvalido}
		<p class="text-sm leading-relaxed text-slate-300">
			Este link expirou ou não vale mais. Peça outro na tela de login.
		</p>
		<a href={resolve('/admin/esqueci')} class="text-center text-sm">Pedir outro link</a>
	{:else}
		<form method="post" use:enhance class="flex flex-col gap-5">
			<input type="hidden" name="token" value={token} />
			<label class="flex flex-col gap-1.5 text-sm font-normal text-slate-200">
				Nova senha
				<CampoSenha name="senha" autocomplete="new-password" minlength={8} />
			</label>
			<label class="flex flex-col gap-1.5 text-sm font-normal text-slate-200">
				Confirme a senha
				<CampoSenha name="confirmacao" autocomplete="new-password" minlength={8} />
			</label>
			{#if form?.mensagem}
				<p role="alert" class="text-sm text-amber-300">{form.mensagem}</p>
			{/if}
			<button
				class="min-h-12 rounded-md bg-kxp-blue-500 font-semibold tracking-wide text-white uppercase hover:bg-kxp-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
				>Salvar senha</button
			>
			<a href={resolve('/admin/login')} class="text-center text-sm">Voltar ao login</a>
		</form>
	{/if}
</CartaoAcesso>
