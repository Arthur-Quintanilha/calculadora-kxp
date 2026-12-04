<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatarHoras, formatarMultiplicador } from '#lib/formatacao.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
	const dataPublicacao = new Intl.DateTimeFormat('pt-BR', {
		dateStyle: 'short',
		timeStyle: 'short',
		timeZone: 'America/Sao_Paulo'
	});
	const campo =
		'rounded-lg border-white/20 bg-kxp-ink text-slate-100 focus:border-kxp-blue-400 focus:ring-kxp-blue-400';
	const campos = $derived([
		{
			nome: 'valorHoraCentavos',
			rotulo: 'Valor da hora (R$)',
			valor: data.vigente ? data.vigente.valorHoraCentavos / 100 : '',
			decimal: true
		},
		{ nome: 'margemPercentual', rotulo: 'Margem (%)', valor: data.vigente?.margemPercentual ?? '' },
		{
			nome: 'capacidadeSemanalHoras',
			rotulo: 'Capacidade semanal (h)',
			valor: data.vigente?.capacidadeSemanalHoras ?? ''
		},
		{
			nome: 'multBaixaPct',
			rotulo: 'Complexidade baixa (%)',
			valor: data.vigente?.multBaixaPct ?? ''
		},
		{
			nome: 'multMediaPct',
			rotulo: 'Complexidade média (%)',
			valor: data.vigente?.multMediaPct ?? ''
		},
		{ nome: 'multAltaPct', rotulo: 'Complexidade alta (%)', valor: data.vigente?.multAltaPct ?? '' }
	]);
</script>

<svelte:head><title>Regras de preço · Painel da calculadora</title></svelte:head>

<h1 class="text-3xl font-bold text-white">Regras de preço</h1>
<p class="mt-2 text-slate-400">Novas publicações se aplicam às próximas simulações.</p>

{#if form?.erro}
	<p role="alert" class="mt-5 rounded-lg bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
		{form.erro}
	</p>
{/if}

{#snippet multiplicador(pct: number)}
	×{formatarMultiplicador(pct)}
{/snippet}

<section class="mt-6 rounded-2xl border border-white/10 bg-kxp-surface p-6">
	<h2 class="text-lg font-semibold text-white">Regra vigente</h2>
	{#if data.vigente}
		{@const regra = data.vigente}
		<p class="mt-2 text-kxp-blue-400">Versão {regra.versao}</p>
		<dl class="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
			<div>
				<dt class="text-sm text-slate-400">Valor da hora</dt>
				<dd>{reais.format(regra.valorHoraCentavos / 100)}</dd>
			</div>
			<div>
				<dt class="text-sm text-slate-400">Margem</dt>
				<dd>{regra.margemPercentual}%</dd>
			</div>
			<div>
				<dt class="text-sm text-slate-400">Capacidade semanal</dt>
				<dd>{formatarHoras(regra.capacidadeSemanalHoras)}</dd>
			</div>
			<div>
				<dt class="text-sm text-slate-400">Complexidade baixa</dt>
				<dd>{@render multiplicador(regra.multBaixaPct)}</dd>
			</div>
			<div>
				<dt class="text-sm text-slate-400">Complexidade média</dt>
				<dd>{@render multiplicador(regra.multMediaPct)}</dd>
			</div>
			<div>
				<dt class="text-sm text-slate-400">Complexidade alta</dt>
				<dd>{@render multiplicador(regra.multAltaPct)}</dd>
			</div>
		</dl>
	{:else}
		<p class="mt-2 text-slate-400">Nenhuma regra publicada.</p>
	{/if}
</section>

<form
	method="post"
	action="?/criar"
	use:enhance
	class="mt-6 rounded-2xl border border-white/10 bg-kxp-surface p-6"
>
	<h2 class="text-lg font-semibold text-white">Nova versão</h2>
	<p id="ajuda-multiplicadores" class="mt-2 text-sm text-slate-400">
		Nos multiplicadores, 100% mantém o valor e 115% equivale a ×1,15.
	</p>
	<div class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
		{#each campos as { nome, rotulo, valor, decimal } (nome)}
			<label class="flex flex-col gap-1.5 text-sm font-normal text-slate-200">
				{rotulo}
				<input
					name={nome}
					inputmode={decimal ? 'decimal' : 'numeric'}
					aria-describedby={nome.startsWith('mult') ? 'ajuda-multiplicadores' : undefined}
					value={form?.valores?.[nome] ?? valor}
					required
					class={campo}
				/>
			</label>
		{/each}
	</div>
	<button
		class="mt-5 min-h-11 rounded-md bg-kxp-blue-500 px-5 font-semibold text-white uppercase hover:bg-kxp-blue-600"
	>
		Salvar rascunho
	</button>
</form>

<section class="mt-8">
	<h2 id="historico" class="text-lg font-semibold text-white">Histórico de versões</h2>
	{#if data.regras.length}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex (permite rolar a tabela pelo teclado) -->
		<div
			class="mt-4 overflow-x-auto rounded-xl border border-white/10"
			role="region"
			aria-labelledby="historico"
			tabindex="0"
		>
			<table class="w-full text-left text-sm whitespace-nowrap">
				<thead class="bg-kxp-surface text-slate-400">
					<tr>
						{#each ['Versão', 'Valor da hora', 'Margem', 'Capacidade', 'Baixa / Média / Alta', 'Publicação', 'Situação'] as coluna (coluna)}
							<th scope="col" class="px-4 py-3 font-medium">{coluna}</th>
						{/each}
					</tr>
				</thead>
				<tbody class="divide-y divide-white/10">
					{#each data.regras as regra (regra.id)}
						<tr>
							<th scope="row" class="px-4 py-3 font-medium">v{regra.versao}</th>
							<td class="px-4 py-3">{reais.format(regra.valorHoraCentavos / 100)}</td>
							<td class="px-4 py-3">{regra.margemPercentual}%</td>
							<td class="px-4 py-3">{formatarHoras(regra.capacidadeSemanalHoras)}</td>
							<td class="px-4 py-3">
								{@render multiplicador(regra.multBaixaPct)} /
								{@render multiplicador(regra.multMediaPct)} /
								{@render multiplicador(regra.multAltaPct)}
							</td>
							<td class="px-4 py-3"
								>{regra.vigenteDesde ? dataPublicacao.format(regra.vigenteDesde) : '—'}</td
							>
							<td class="px-4 py-3">
								{#if regra.id === data.vigente?.id}
									<span class="font-medium text-green-300">Vigente</span>
								{:else if regra.vigenteDesde}
									<span class="text-slate-400">Substituída</span>
								{:else if !data.vigente || regra.versao > data.vigente.versao}
									<form method="post" action="?/publicar" use:enhance>
										<input type="hidden" name="id" value={regra.id} />
										<button
											aria-label="Publicar versão {regra.versao}"
											class="rounded-md border border-white/20 px-3 py-1.5 text-slate-200 hover:border-white/40 hover:text-white"
											>Publicar</button
										>
									</form>
								{:else}
									<span class="text-slate-400">Rascunho superado</span>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else}
		<p class="mt-2 text-slate-400">Nenhuma versão cadastrada.</p>
	{/if}
</section>
