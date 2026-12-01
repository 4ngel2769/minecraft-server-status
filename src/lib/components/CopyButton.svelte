<script lang="ts">
  import { Check, Copy } from 'lucide-svelte';
  import { toast } from '$lib/stores/toast';

  interface Props {
    text: string;
    label?: string;
    compact?: boolean;
  }
  let { text, label = 'Copy', compact = false }: Props = $props();

  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout>;

  async function copy() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
      toast('Copied to clipboard', text.length > 60 ? `${text.slice(0, 57)}…` : text, 'success');
      clearTimeout(timer);
      timer = setTimeout(() => (copied = false), 1800);
    } catch {
      toast('Copy failed', 'Your browser blocked clipboard access.', 'error');
    }
  }
</script>

<button class="btn {compact ? 'h-8 px-2' : ''}" onclick={copy} title={text} aria-label={label}>
  {#if copied}<Check size={14} class="text-grass" />{:else}<Copy size={14} />{/if}
  {#if !compact}<span>{copied ? 'Copied' : label}</span>{/if}
</button>
