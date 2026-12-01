<script lang="ts">
  interface Props {
    compact?: boolean;
  }
  let { compact = false }: Props = $props();
</script>

<a href="/" class="group flex items-center gap-3" aria-label="Blockwatch home">
  <svg viewBox="0 0 32 32" class="h-9 w-9 shrink-0" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="var(--color-grass-deep)" d="M4 10h8V6h8v4h8v12h-8v4h-8v-4H4z" />
    <path fill="var(--color-grass)" d="M4 10h8v4H4zm16 0h8v4h-8zM12 6h8v4h-8z" />
    <path fill="var(--color-ink)" d="M10 14h4v4h-4zm8 0h4v4h-4z" />
    <path fill="var(--color-gold)" d="M14 22h4v2h-4z" />
  </svg>
  <span class="leading-none">
    <span class="block font-pixel text-[15px] tracking-tight text-[var(--color-grass)] group-hover:text-[var(--color-gold)] transition-colors">
      BLOCKWATCH
    </span>
    {#if !compact}
      <span class="label-mono mt-1 block">Server status &amp; MOTD studio</span>
    {/if}
  </span>
</a>
