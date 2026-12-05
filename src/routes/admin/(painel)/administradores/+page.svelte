<script lang="ts">
	import { enhance } from '$app/forms';
	import CampoSenha from '#lib/components/CampoSenha.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const campo =
		'rounded-lg border-white/20 bg-kxp-ink text-slate-100 focus:border-kxp-blue-400 focus:ring-kxp-blue-400';
	const botao =
		'min-h-11 w-fit rounded-md bg-kxp-blue-500 px-5 font-semibold tracking-wide text-white uppercase hover:bg-kxp-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
	const quando = (iso: string) =>
		new Date(iso).toLocaleDateString('pt-BR', {
			dateStyle: 'medium',
			timeZone: 'America/Sao_Paulo'
		});

	let dialogo = $state<HTMLDialogElement>();
	let nomeCampo = $state<HTMLInputElement>();
	let ciclo = $state(0);

	function abrir() {
		dialogo?.showModal();
		nomeCampo?.focus();
	}

	$effect(() => {
		if (form?.mensagem && dialogo && !dialogo.open) dialogo.showModal();
	});
</script>

<svelte:head><title>Administradores · Painel da calculadora</title></svelte:head>

<header>
	<div class="flex flex-wrap items-center justify-between gap-4">
		<h1 class="text-3xl font-bold text-white">Administradores</h1>
		<button type="button" class={botao} onclick={abrir}>Novo</button>
	</div>
	<p class="mt-2 max-w-2xl text-slate-400">
		Quem aparece aqui entra no painel. O cadastro público da calculadora continua fechado.
	</p>
</header>

{#if form?.criado}
	<p class="mt-6 text-sm text-green-300">Acesso criado para {form.criado}.</p>
{/if}

<section class="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-kxp-surface">
	<table class="w-full border-collapse">
		<thead>
			<tr class="border-b border-white/10">
				<th class="px-4 py-3 text-left text-sm font-medium text-slate-400">Pessoa</th>
				<th class="px-4 py-3 text-left text-sm font-medium text-slate-400">Desde</th>
			</tr>
		</thead>
		<tbody>
			{#each data.administradores as pessoa (pessoa.id)}
				<tr class="border-b border-white/5 last:border-0">
					<td class="px-4 py-3.5">
						<div class="font-medium text-slate-100">
							{pessoa.nome}
							{#if pessoa.id === data.user.id}
								<span class="ml-2 text-xs font-normal text-slate-400">você</span>
							{/if}
						</div>
						<div class="mt-1 text-sm text-slate-400">{pessoa.email}</div>
					</td>
					<td class="px-4 py-3.5 text-sm whitespace-nowrap text-slate-300"
						>{quando(pessoa.criadoEm)}</td
					>
				</tr>
			{/each}
		</tbody>
	</table>
</section>

<dialog
	bind:this={dialogo}
	aria-labelledby="titulo-novo-acesso"
	class="m-auto w-[min(calc(100%-2rem),26rem)] rounded-2xl border border-white/10 bg-kxp-surface p-5 text-slate-100 shadow-lg shadow-black/40 backdrop:bg-black/70 sm:p-6"
	onclick={(evento) => {
		if (evento.target === dialogo) dialogo?.close();
	}}
>
	{#key ciclo}
		<form
			method="post"
			use:enhance={() => {
				return async ({ result, update }) => {
					await update();
					if (result.type === 'success') {
						dialogo?.close();
						ciclo += 1;
					}
				};
			}}
			class="flex flex-col gap-4"
		>
			<h2 id="titulo-novo-acesso" class="text-lg font-semibold text-white">Novo acesso</h2>
			<label class="flex flex-col gap-1.5 text-sm text-slate-200">
				Nome
				<input
					bind:this={nomeCampo}
					name="nome"
					required
					maxlength="80"
					autocomplete="name"
					value={form?.criado ? '' : (form?.nome ?? '')}
					class={campo}
				/>
			</label>
			<label class="flex flex-col gap-1.5 text-sm text-slate-200">
				E-mail
				<input
					name="email"
					type="email"
					required
					autocomplete="off"
					value={form?.criado ? '' : (form?.email ?? '')}
					class={campo}
				/>
			</label>
			<label class="flex flex-col gap-1.5 text-sm text-slate-200" for="senha-admin">
				Senha
				<CampoSenha id="senha-admin" name="senha" autocomplete="new-password" minlength={8} />
			</label>
			<label class="flex flex-col gap-1.5 text-sm text-slate-200" for="confirma-admin">
				Confirmar senha
				<CampoSenha
					id="confirma-admin"
					name="confirmacao"
					autocomplete="new-password"
					minlength={8}
				/>
			</label>
			<p class="text-sm text-slate-400">A senha precisa de pelo menos 8 caracteres.</p>
			{#if form?.mensagem}
				<p role="alert" class="text-sm text-amber-300">{form.mensagem}</p>
			{/if}
			<div class="flex flex-wrap items-center gap-3">
				<button class={botao}>Cadastrar</button>
				<button
					type="button"
					class="min-h-11 rounded-md px-3 font-sans text-sm font-normal text-slate-300 normal-case hover:text-white"
					onclick={() => dialogo?.close()}>Cancelar</button
				>
			</div>
		</form>
	{/key}
</dialog>
