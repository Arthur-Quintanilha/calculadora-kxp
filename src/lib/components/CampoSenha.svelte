<script lang="ts">
	let {
		id,
		name,
		autocomplete,
		required = true,
		minlength
	}: {
		id?: string;
		name: string;
		autocomplete: 'current-password' | 'new-password';
		required?: boolean;
		minlength?: number;
	} = $props();

	let visivel = $state(false);
</script>

<div class="relative">
	<input
		{id}
		{name}
		type={visivel ? 'text' : 'password'}
		{autocomplete}
		{required}
		{minlength}
		class="w-full rounded-lg border-white/20 bg-kxp-ink pr-11 text-slate-100 focus:border-kxp-blue-400 focus:ring-kxp-blue-400"
	/>
	<button
		type="button"
		class="absolute inset-y-0 right-0 grid w-11 place-items-center text-slate-400 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kxp-blue-400"
		aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
		aria-pressed={visivel}
		onclick={() => (visivel = !visivel)}
	>
		<svg
			aria-hidden="true"
			width="20"
			height="20"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			{#if visivel}
				<path d="M3 3l18 18" />
				<path d="M10.6 10.6a3 3 0 0 0 4.2 4.2" />
				<path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-3.1 4.2" />
				<path d="M6.1 6.1C3.7 7.9 2 12 2 12s3.5 7 10 7c1.5 0 2.9-.3 4.2-.9" />
			{:else}
				<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
				<circle cx="12" cy="12" r="3" />
			{/if}
		</svg>
	</button>
</div>
