<script lang="ts">
  interface Props {
    label: string;
    value: string | number;
    unit?: string;
    hint?: string;
    tone?: 'grass' | 'gold' | 'cyan' | 'violet';
  }
  let { label, value, unit = '', hint = '', tone = 'grass' }: Props = $props();

  const tones: Record<NonNullable<Props['tone']>, string> = {
    grass: 'text-grass',
    gold: 'text-gold',
    cyan: 'text-cyan',
    violet: 'text-violet'
  };
</script>

<div class="card p-4">
  <p class="label-mono">{label}</p>
  <p class="mt-3 font-mono text-2xl font-bold tabular-nums {tones[tone]}">
    {value}{#if unit}<span class="ml-1 text-sm font-normal text-muted">{unit}</span>{/if}
  </p>
  {#if hint}<p class="mt-1 truncate text-xs text-faint">{hint}</p>{/if}
</div>
