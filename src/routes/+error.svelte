<script lang="ts">
  import { page } from '$app/state';
  import { ArrowLeft } from 'lucide-svelte';
</script>

<svelte:head><title>{page.status} · Blockwatch</title></svelte:head>

<div class="mx-auto max-w-lg py-24 text-center">
  <p class="font-mono text-6xl font-bold text-grass">{page.status}</p>
  <h1 class="mt-4 text-2xl font-semibold">Something went wrong</h1>
  <p class="mt-2 text-sm text-muted">{page.error?.message ?? 'The page could not be loaded.'}</p>
  <a href="/" class="btn btn-primary mt-8"><ArrowLeft size={14} /> Back to status</a>
</div>
