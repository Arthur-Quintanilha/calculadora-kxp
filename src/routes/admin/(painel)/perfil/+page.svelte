<script lang="ts">
	import { enhance } from '$app/forms';
	import CampoSenha from '#lib/components/CampoSenha.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const campo =
		'rounded-lg border-white/20 bg-kxp-ink text-slate-100 focus:border-kxp-blue-400 focus:ring-kxp-blue-400';
	const botao =
		'min-h-11 w-fit rounded-md bg-kxp-blue-500 px-5 font-semibold tracking-wide text-white uppercase hover:bg-kxp-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
	const inicial = $derived(data.user.nome.trim().charAt(0).toUpperCase() || 'A');

	let editando = $state(false);

	function focar(node: HTMLInputElement) {
		node.focus();
	}
</script>

<svelte:head><title>Perfil · Painel da calculadora</title></svelte:head>

<header class="max-w-xl">
	<h1 class="text-3xl font-bold text-balance text-white">Perfil</h1>
</header>

<section class="mt-8 max-w-xl rounded-2xl border border-white/10 bg-kxp-surface p-5 sm:p-6">
	{#if editando}
		<form
			method="post"
			action="?/dados"
			use:enhance={() => {
				return async ({ result, update }) => {
					await update();
					if (result.type === 'success') editando = false;
				};
			}}
			class="flex flex-col gap-4"
		>
			<label class="flex flex-col gap-1.5 text-sm text-slate-200">
				Nome
				<input
					name="nome"
					required
					maxlength="80"
					autocomplete="name"
					use:focar
					value={form?.nome ?? data.user.nome}
					class={campo}
				/>
			</label>
			<label class="flex flex-col gap-1.5 text-sm text-slate-200">
				E-mail
				<input
					name="email"
					type="email"
					required
					autocomplete="email"
					value={form?.email ?? data.user.email}
					class={campo}
				/>
			</label>
			{#if form?.mensagem}
				<p role="alert" class="text-sm text-amber-300">{form.mensagem}</p>
			{/if}
			<div class="flex flex-wrap items-center gap-3">
				<button class={botao}>Salvar</button>
				<button
					type="button"
					class="min-h-11 rounded-md px-3 font-sans text-sm font-normal text-slate-300 normal-case hover:text-white"
					onclick={() => (editando = false)}>Cancelar</button
				>
			</div>
		</form>
	{:else}
		<div class="flex items-center gap-3">
			<span
				aria-hidden="true"
				class="grid size-11 shrink-0 place-items-center rounded-full bg-kxp-blue-500/20 font-display text-lg font-bold text-white"
				>{inicial}</span
			>
			<div class="min-w-0 flex-1">
				<p class="truncate font-medium text-white">{data.user.nome}</p>
				<p class="truncate text-sm text-slate-300">{data.user.email}</p>
			</div>
			<button
				type="button"
				class="grid size-11 shrink-0 place-items-center rounded-lg text-slate-300 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kxp-blue-400"
				aria-label="Editar nome e e-mail"
				onclick={() => (editando = true)}
			>
				<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none">
					<path
						d="M4 20h4L18.5 9.5a2.12 2.12 0 0 0-3-3L5 17v3z"
						stroke="currentColor"
						stroke-width="1.8"
						stroke-linejoin="round"
					/>
					<path d="M13.5 6.5l3 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
				</svg>
			</button>
		</div>
		{#if form?.salvo === 'dados'}
			<p class="mt-4 text-sm text-green-300">Dados atualizados.</p>
		{/if}
	{/if}

	<div class="mt-6 border-t border-white/10 pt-6">
		<h2 class="text-lg font-semibold text-white">Senha</h2>
		<p class="mt-2 text-sm text-slate-300">
			A nova senha precisa de pelo menos 8 caracteres. Você continua conectado neste navegador.
		</p>
		<form id="esqueci-senha" method="post" action="?/esqueci" use:enhance></form>
		<form method="post" action="?/senha" use:enhance class="mt-5 flex flex-col gap-4">
			<label class="flex flex-col gap-1.5 text-sm text-slate-200" for="senha-atual">
				Senha atual
				<CampoSenha id="senha-atual" name="senhaAtual" autocomplete="current-password" />
			</label>
			<div>
				<button
					type="submit"
					form="esqueci-senha"
					class="font-sans text-sm font-normal text-kxp-blue-400 normal-case hover:text-white"
					>Esqueci minha senha atual</button
				>
				{#if form?.enviado}
					<p class="mt-2 text-sm text-green-300">
						{#if form.porEmail}
							Enviamos o link para {data.user.email}. Ele vale por 1 hora.
						{:else}
							O link foi gerado e vale por 1 hora. Ele aparece no log do servidor.
						{/if}
					</p>
				{/if}
				{#if form?.mensagemEsqueci}
					<p role="alert" class="mt-2 text-sm text-amber-300">{form.mensagemEsqueci}</p>
				{/if}
			</div>
			<label class="flex flex-col gap-1.5 text-sm text-slate-200" for="senha-nova">
				Nova senha
				<CampoSenha id="senha-nova" name="senhaNova" autocomplete="new-password" minlength={8} />
			</label>
			<label class="flex flex-col gap-1.5 text-sm text-slate-200" for="confirmacao">
				Confirmar nova senha
				<CampoSenha id="confirmacao" name="confirmacao" autocomplete="new-password" minlength={8} />
			</label>
			{#if form?.mensagemSenha}
				<p role="alert" class="text-sm text-amber-300">{form.mensagemSenha}</p>
			{/if}
			{#if form?.salvo === 'senha'}
				<p class="text-sm text-green-300">Senha alterada.</p>
			{/if}
			<button class={botao}>Alterar senha</button>
		</form>
	</div>
</section>
