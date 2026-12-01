<script lang="ts">
  import { ArrowRight } from 'lucide-svelte';
  import type { ActionData, PageData } from './$types';

  let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<svelte:head><title>Sign in · Blockwatch</title></svelte:head>

<div class="mx-auto max-w-md py-14">
  <h1 class="text-3xl font-bold tracking-tight">Welcome back</h1>
  <p class="mt-2 text-sm text-muted">Sign in to save servers and keep your list in sync.</p>

  <form method="POST" class="card mt-8 space-y-4 p-6">
    <input type="hidden" name="redirectTo" value={data.redirectTo} />
    <label class="block">
      <span class="label-mono mb-2 block">Email</span>
      <input class="input" type="email" name="email" autocomplete="email" required placeholder="you@example.com" />
    </label>
    <label class="block">
      <span class="label-mono mb-2 block">Password</span>
      <input class="input" type="password" name="password" autocomplete="current-password" required placeholder="••••••••" />
    </label>
    {#if form?.error}<p class="font-mono text-xs text-danger" role="alert">{form.error}</p>{/if}
    <button class="btn btn-primary w-full" type="submit">Sign in <ArrowRight size={14} /></button>
    <p class="text-center text-xs text-muted">No account? <a href="/auth/signup" class="text-grass hover:underline">Create one</a></p>
  </form>
</div>
