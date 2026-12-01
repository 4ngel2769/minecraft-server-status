<script lang="ts">
  interface Props {
    online: boolean;
    label?: string;
  }
  let { online, label }: Props = $props();
</script>

<span class="inline-flex items-center gap-2 border px-3 py-1 font-mono text-xs {online
  ? 'border-grass/40 bg-grass/10 text-grass'
  : 'border-danger/40 bg-danger/10 text-danger'}">
  <span class="status-dot {online ? '' : 'opacity-60'}"></span>
  {label ?? (online ? 'ONLINE' : 'OFFLINE')}
</span>
