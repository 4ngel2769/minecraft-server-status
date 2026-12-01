<script lang="ts">
  import { parseMinecraftColors } from '$lib/motd';

  interface Props {
    lines: string[];
    icon?: string | null;
    title?: string;
  }
  let { lines, icon = null, title = 'minecraft-server' }: Props = $props();

  const rendered = $derived(lines.map((line) => parseMinecraftColors(line)));
</script>

<div class="inset overflow-hidden">
  <div class="flex items-center gap-3 border-b border-line bg-panel px-4 py-3">
    <div class="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-md border border-line bg-[#313233]">
      {#if icon}
        <img src={icon} alt="Server icon" class="h-full w-full object-cover" />
      {:else}
        <span class="font-pixel text-[10px] text-[#9aa39a]">?</span>
      {/if}
    </div>
    <div class="min-w-0 flex-1">
      <p class="truncate font-pixel text-[11px] text-[#e8f1ea]">{title}</p>
      <p class="font-mono text-[10px] text-[#88928a]">Minecraft server list</p>
    </div>
    <span class="font-mono text-[10px] text-[#88928a]">●</span>
  </div>

  <div class="min-h-28 bg-[#313233] px-5 py-5">
    {#each rendered as line (line)}
      <div class="mc-text whitespace-pre-wrap break-words text-[#e8f1ea]">
        {#if line}{@html line}{:else}&nbsp;{/if}
      </div>
    {/each}
  </div>
</div>
