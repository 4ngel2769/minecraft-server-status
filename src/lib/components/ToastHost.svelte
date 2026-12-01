<script lang="ts">
  import { CheckCircle2, Info, X, XCircle } from 'lucide-svelte';
  import { fly } from 'svelte/transition';
  import { toasts, dismiss } from '$lib/stores/toast';
</script>

<div class="pointer-events-none fixed bottom-5 right-5 z-50 flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
  {#each $toasts as item (item.id)}
    <div in:fly={{ y: 12, duration: 180 }} out:fly={{ y: 8, duration: 140 }} class="card pointer-events-auto flex items-start gap-3 p-3 shadow-xl">
      <span class="mt-0.5 {item.kind === 'error' ? 'text-danger' : item.kind === 'success' ? 'text-grass' : 'text-cyan'}">
        {#if item.kind === 'error'}<XCircle size={18} />{:else if item.kind === 'success'}<CheckCircle2 size={18} />{:else}<Info size={18} />{/if}
      </span>
      <div class="min-w-0 flex-1">
        <p class="font-mono text-xs font-bold">{item.title}</p>
        {#if item.message}<p class="mt-1 text-xs text-muted">{item.message}</p>{/if}
      </div>
      <button class="text-faint transition-colors hover:text-text" onclick={() => dismiss(item.id)} aria-label="Dismiss notification">
        <X size={14} />
      </button>
    </div>
  {/each}
</div>
