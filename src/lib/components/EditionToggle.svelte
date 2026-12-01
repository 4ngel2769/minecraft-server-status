<script lang="ts">
  import { Boxes, Cpu } from 'lucide-svelte';
  import type { Edition } from '$lib/types';

  let { value = $bindable<Edition>('java') }: { value: Edition } = $props();

  const options: Array<{ id: Edition; label: string; detail: string; icon: typeof Cpu }> = [
    { id: 'java', label: 'Java', detail: 'PC / Mac / Linux', icon: Cpu },
    { id: 'bedrock', label: 'Bedrock', detail: 'Console / Mobile', icon: Boxes }
  ];
</script>

<div class="grid grid-cols-2 gap-2" role="group" aria-label="Server edition">
  {#each options as option (option.id)}
    <button
      type="button"
      onclick={() => (value = option.id)}
      aria-pressed={value === option.id}
      class="flex items-center gap-3 border p-3 text-left transition-colors {value === option.id
        ? 'border-grass bg-grass/10 text-grass'
        : 'border-line bg-surface/40 text-muted hover:border-line-bright'}"
    >
      <option.icon size={18} class="shrink-0" />
      <span>
        <span class="block font-mono text-xs font-bold">{option.label}</span>
        <span class="block text-[11px] opacity-70">{option.detail}</span>
      </span>
    </button>
  {/each}
</div>
