<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { formatarHoras } from '#lib/formatacao.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	// Diferente do site, o painel mostra os centavos: é aqui que eles são editados.
	const custoBase = (centavos: number) =>
		(centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

	const abas = [
		{ id: 'funcionalidades', rotulo: 'Funcionalidades' },
		{ id: 'tipos', rotulo: 'Tipos de projeto' }
	];

	const rotulo = 'flex flex-col gap-1.5 text-sm font-normal text-slate-200';
	const campo =
		'rounded-lg border-white/20 bg-kxp-ink text-slate-100 focus:border-kxp-blue-400 focus:ring-kxp-blue-400';
	const cabecalho = 'px-4 py-3 text-left text-sm font-medium text-slate-400';
	const celula = 'px-4 py-3.5 align-top';
	const botaoPrimario =
		'min-h-11 rounded-md bg-kxp-blue-500 px-5 font-semibold tracking-wide text-white uppercase hover:bg-kxp-blue-600';
	const botaoSecundario =
		'rounded-md border border-white/20 px-3 py-1.5 text-sm text-slate-200 no-underline hover:border-white/40 hover:text-white';

	const rota = resolve('/admin/(painel)/catalogo');
	const funcionalidadeEmEdicao = $derived(data.funcionalidades.find((f) => f.id === data.editar));
	const tipoEmEdicao = $derived(data.tipos.find((t) => t.id === data.editar));
	const abrindoFormulario = $derived(
		data.novo || (data.aba === 'tipos' ? !!tipoEmEdicao : !!funcionalidadeEmEdicao)
	);
	// Vai na URL do action para o formulário continuar aberto quando o envio falha.
	const estado = $derived(data.editar ? `editar=${data.editar}` : 'novo=1');
	const digitado = $derived(form?.valores);
</script>

<svelte:head><title>Catálogo · Painel da calculadora</title></svelte:head>

{#snippet situacao(ativo: boolean)}
	{#if ativo}
		<span class="rounded-full bg-green-500/15 px-2.5 py-1 text-xs font-medium text-green-300"
			>Ativo</span
		>
	{:else}
		<span class="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-slate-400"
			>Inativo</span
		>
	{/if}
{/snippet}

{#snippet alternar(acao: string, id: number, ativo: boolean)}
	<form method="post" action="?/{acao}&aba={data.aba}" use:enhance>
		<input type="hidden" name="id" value={id} />
		<input type="hidden" name="ativo" value={!ativo} />
		<button class="text-sm text-slate-400 hover:text-white">{ativo ? 'Desativar' : 'Ativar'}</button
		>
	</form>
{/snippet}

<header class="flex flex-wrap items-center justify-between gap-4">
	<div>
		<h1 class="text-3xl font-bold text-white">Catálogo</h1>
		<p class="mt-2 text-slate-400">
			O que o visitante escolhe na calculadora e o que a LLM pode sugerir.
		</p>
	</div>
	{#if abrindoFormulario}
		<a href="{rota}?aba={data.aba}" class={botaoSecundario}>Cancelar</a>
	{:else}
		<a
			href="{rota}?aba={data.aba}&novo=1"
			class="{botaoPrimario} grid place-items-center no-underline"
		>
			{data.aba === 'tipos' ? 'Novo tipo de projeto' : 'Nova funcionalidade'}
		</a>
	{/if}
</header>

<nav aria-label="Abas do catálogo" class="mt-7 flex gap-1 border-b border-white/10">
	{#each abas as aba (aba.id)}
		<a
			href="{rota}?aba={aba.id}"
			aria-current={data.aba === aba.id ? 'page' : undefined}
			class="-mb-px border-b-2 border-transparent px-4 py-3 text-slate-400 no-underline hover:text-white aria-[current=page]:border-kxp-blue-500 aria-[current=page]:font-medium aria-[current=page]:text-white"
			>{aba.rotulo}</a
		>
	{/each}
</nav>

{#if form?.erro}
	<p role="alert" class="mt-5 rounded-lg bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
		{form.erro}
	</p>
{/if}

{#if data.aba === 'funcionalidades'}
	{#if abrindoFormulario}
		{@const atual = funcionalidadeEmEdicao}
		<form
			method="post"
			action="?/{atual
				? 'salvarFuncionalidade'
				: 'criarFuncionalidade'}&aba=funcionalidades&{estado}"
			use:enhance
			class="mt-6 flex flex-col gap-5 rounded-2xl border border-white/10 bg-kxp-surface p-6"
		>
			<h2 class="text-lg font-semibold text-white">
				{atual ? `Editar ${atual.nome}` : 'Nova funcionalidade'}
			</h2>
			{#if atual}<input type="hidden" name="id" value={atual.id} />{/if}
			<div class="grid gap-5 md:grid-cols-[2fr_1fr]">
				<label class={rotulo}>
					Nome
					<input
						name="nome"
						required
						maxlength="120"
						value={digitado?.nome ?? atual?.nome ?? ''}
						class={campo}
					/>
				</label>
				<label class={rotulo}>
					Horas estimadas
					<input
						name="horasEstimadas"
						type="number"
						min="1"
						max="2000"
						step="1"
						required
						value={digitado?.horasEstimadas ?? atual?.horasEstimadas ?? ''}
						class={campo}
					/>
				</label>
			</div>
			<label class={rotulo}>
				Descrição para a LLM
				<textarea
					name="descricaoLlm"
					rows="2"
					required
					maxlength="300"
					class={campo}
					value={digitado?.descricaoLlm ?? atual?.descricaoLlm ?? ''}></textarea>
				<span class="text-xs text-slate-400">
					É por este texto que a LLM reconhece a funcionalidade na descrição do visitante.
				</span>
			</label>
			<div class="flex gap-3">
				<button class={botaoPrimario}>{atual ? 'Salvar' : 'Criar'}</button>
				<a href="{rota}?aba={data.aba}" class="{botaoSecundario} grid place-items-center"
					>Cancelar</a
				>
			</div>
		</form>
	{/if}

	<div class="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-kxp-surface">
		<table class="w-full border-collapse">
			<thead>
				<tr class="border-b border-white/10">
					<th class={cabecalho}>Funcionalidade</th>
					<th class={cabecalho}>Horas</th>
					<th class={cabecalho}>Situação</th>
					<th class={cabecalho}><span class="sr-only">Ações</span></th>
				</tr>
			</thead>
			<tbody>
				{#each data.funcionalidades as f (f.id)}
					<tr class="border-b border-white/5 last:border-0">
						<td class="{celula} min-w-64">
							<span class="flex flex-wrap items-center gap-2">
								<span class="font-medium {f.ativo ? 'text-slate-100' : 'text-slate-400'}"
									>{f.nome}</span
								>
								{#if f.ehOutro}
									<span
										class="rounded-full border border-kxp-blue-400/50 px-2 py-0.5 text-xs text-blue-300"
										>Sempre ativo</span
									>
								{/if}
							</span>
							<span class="mt-1 block text-sm text-slate-400">{f.descricaoLlm}</span>
						</td>
						<td class="{celula} whitespace-nowrap text-slate-200"
							>{formatarHoras(f.horasEstimadas)}</td
						>
						<td class={celula}>{@render situacao(f.ativo)}</td>
						<td class="{celula} whitespace-nowrap">
							<span class="flex items-center gap-4">
								<a
									href="{rota}?aba={data.aba}&editar={f.id}"
									class="text-sm text-slate-300 hover:text-white">Editar</a
								>
								{#if !f.ehOutro}
									{@render alternar('alternarFuncionalidade', f.id, f.ativo)}
								{/if}
							</span>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{:else}
	{#if abrindoFormulario}
		{@const atual = tipoEmEdicao}
		<form
			method="post"
			action="?/{atual ? 'salvarTipo' : 'criarTipo'}&aba=tipos&{estado}"
			use:enhance
			class="mt-6 flex flex-col gap-5 rounded-2xl border border-white/10 bg-kxp-surface p-6"
		>
			<h2 class="text-lg font-semibold text-white">
				{atual ? `Editar ${atual.nome}` : 'Novo tipo de projeto'}
			</h2>
			{#if atual}<input type="hidden" name="id" value={atual.id} />{/if}
			<div class="grid gap-5 md:grid-cols-[2fr_1fr]">
				<label class={rotulo}>
					Nome
					<input
						name="nome"
						required
						maxlength="120"
						value={digitado?.nome ?? atual?.nome ?? ''}
						class={campo}
					/>
				</label>
				<label class={rotulo}>
					Custo base (R$)
					<input
						name="custoBaseCentavos"
						type="number"
						min="0"
						max="1000000"
						step="0.01"
						required
						value={digitado?.custoBaseCentavos ?? (atual ? atual.custoBaseCentavos / 100 : '')}
						class={campo}
					/>
				</label>
			</div>
			<label class={rotulo}>
				Descrição para a LLM
				<textarea
					name="descricaoLlm"
					rows="2"
					required
					maxlength="300"
					class={campo}
					value={digitado?.descricaoLlm ?? atual?.descricaoLlm ?? ''}></textarea>
				<span class="text-xs text-slate-400">
					É por este texto que a LLM escolhe o tipo de projeto a partir da descrição do visitante.
				</span>
			</label>
			<div class="flex gap-3">
				<button class={botaoPrimario}>{atual ? 'Salvar' : 'Criar'}</button>
				<a href="{rota}?aba={data.aba}" class="{botaoSecundario} grid place-items-center"
					>Cancelar</a
				>
			</div>
		</form>
	{/if}

	<div class="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-kxp-surface">
		<table class="w-full border-collapse">
			<thead>
				<tr class="border-b border-white/10">
					<th class={cabecalho}>Tipo de projeto</th>
					<th class={cabecalho}>Custo base</th>
					<th class={cabecalho}>Situação</th>
					<th class={cabecalho}><span class="sr-only">Ações</span></th>
				</tr>
			</thead>
			<tbody>
				{#each data.tipos as t (t.id)}
					<tr class="border-b border-white/5 last:border-0">
						<td class="{celula} min-w-64">
							<span class="font-medium {t.ativo ? 'text-slate-100' : 'text-slate-400'}"
								>{t.nome}</span
							>
							<span class="mt-1 block text-sm text-slate-400">{t.descricaoLlm}</span>
						</td>
						<td class="{celula} whitespace-nowrap text-slate-200"
							>{custoBase(t.custoBaseCentavos)}</td
						>
						<td class={celula}>{@render situacao(t.ativo)}</td>
						<td class="{celula} whitespace-nowrap">
							<span class="flex items-center gap-4">
								<a
									href="{rota}?aba={data.aba}&editar={t.id}"
									class="text-sm text-slate-300 hover:text-white">Editar</a
								>
								{@render alternar('alternarTipo', t.id, t.ativo)}
							</span>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/if}
