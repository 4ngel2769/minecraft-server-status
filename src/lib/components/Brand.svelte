<script lang="ts">
  interface Props {
    compact?: boolean;
  }
  let { compact = false }: Props = $props();
</script>

<a href="/" class="group inline-flex items-center gap-2.5" aria-label="Blockwatch home">
  <svg viewBox="0 0 32 32" class="h-8 w-8 shrink-0" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#2fa762" d="M4 11h8V7h8v4h8v14h-8v4h-8v-4H4z" />
    <path fill="#5ce08a" d="M4 11h8v4H4zm16 0h8v4h-8zM12 7h8v4h-8z" />
    <path fill="#0a0c0e" d="M10 15h4v4h-4zm8 0h4v4h-4z" />
    <path fill="#e8bd5a" d="M14 23h4v2h-4z" />
  </svg>
  <span class="leading-tight">
    <span class="block font-mono text-sm font-bold tracking-[0.18em] text-text transition-colors group-hover:text-grass">BLOCKWATCH</span>
    {#if !compact}
      <span class="label-mono mt-0.5 block">Server status &amp; MOTD studio</span>
    {/if}
  </span>
</a>
