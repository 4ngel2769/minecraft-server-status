<script lang="ts">
  interface Props {
    online: boolean;
    label?: string;
  }
  let { online, label }: Props = $props();
</script>

<span
  class="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs {online
    ? 'border-grass/35 bg-grass/10 text-grass'
    : 'border-danger/35 bg-danger/10 text-danger'}"
>
  <span class="status-dot" class:opacity-60={!online}></span>
  {label ?? (online ? 'ONLINE' : 'OFFLINE')}
</span>
