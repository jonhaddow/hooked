<script lang="ts" module>
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	export type ButtonVariant = 'default' | 'outline' | 'secondary' | 'destructive';
	export type ButtonSize = 'default' | 'sm';

	type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & { ref?: U | null };

	export type ButtonProps = WithElementRef<HTMLButtonAttributes> &
		WithElementRef<HTMLAnchorAttributes> & {
			variant?: ButtonVariant;
			size?: ButtonSize;
			full?: boolean;
		};
</script>

<script lang="ts">
	let {
		class: className,
		variant = 'default',
		size = 'default',
		full = false,
		ref = $bindable(null),
		href = undefined,
		// Unset, like a plain button: a submit button inside a form.
		type,
		disabled,
		children,
		...restProps
	}: ButtonProps = $props();
</script>

{#if href}
	<a
		bind:this={ref}
		data-slot="button"
		data-variant={variant}
		data-size={size}
		class={['btn', full && 'full', className]}
		href={disabled ? undefined : href}
		aria-disabled={disabled}
		role={disabled ? 'link' : undefined}
		tabindex={disabled ? -1 : undefined}
		{...restProps}
	>
		{@render children?.()}
	</a>
{:else}
	<button
		bind:this={ref}
		data-slot="button"
		data-variant={variant}
		data-size={size}
		class={['btn', full && 'full', className]}
		{type}
		{disabled}
		{...restProps}
	>
		{@render children?.()}
	</button>
{/if}

<style>
	/* Round-ended, bold, 48px tall. Pressed, a button shrinks a little and dims,
	   so a tap shows straight away. */
	.btn {
		display: inline-flex;
		flex-shrink: 0;
		align-items: center;
		justify-content: center;
		gap: 8px;
		border: 1.5px solid transparent;
		border-radius: 9999px;
		font-weight: 700;
		white-space: nowrap;
		text-decoration: none;
		user-select: none;
		cursor: pointer;
		outline: none;
		transition:
			scale 100ms ease-out,
			opacity 100ms ease-out,
			background-color 100ms ease-out;
	}

	.btn :global(svg) {
		pointer-events: none;
		flex-shrink: 0;
		width: 16px;
		height: 16px;
	}

	.btn:focus-visible {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}

	.btn:active {
		scale: 0.97;
		opacity: 0.8;
	}

	.btn:disabled,
	.btn[aria-disabled='true'] {
		cursor: not-allowed;
		opacity: 0.45;
	}

	.btn:disabled:active,
	.btn[aria-disabled='true']:active {
		scale: 1;
	}

	.btn[data-variant='default'] {
		background: var(--accent);
		color: var(--on-accent);
	}

	.btn[data-variant='outline'] {
		border-color: var(--ink);
		background: var(--card);
	}

	.btn[data-variant='secondary'] {
		background: var(--line);
		color: var(--ink);
	}

	/* Remove, sign out: quiet red text, so it doesn't outweigh the actions above it. */
	.btn[data-variant='destructive'] {
		background: transparent;
		color: var(--over);
	}

	.btn[data-variant='destructive']:active {
		background: color-mix(in srgb, var(--over) 10%, transparent);
	}

	.btn[data-size='default'] {
		min-height: 48px;
		padding: 0 18px;
		font-size: 15px;
	}

	.btn[data-size='sm'] {
		min-height: 44px;
		padding: 0 12px;
	}

	.full {
		width: 100%;
	}
</style>
