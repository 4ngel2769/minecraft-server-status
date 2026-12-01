<script lang="ts">
  import { ArrowRight } from 'lucide-svelte';
  import type { ActionData, PageData } from './$types';

  let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<svelte:head><title>Create account · Blockwatch</title></svelte:head>

<div class="mx-auto max-w-md py-14">
  <h1 class="text-3xl font-bold tracking-tight">Create an account</h1>
  <p class="mt-2 text-sm text-muted">Save servers and sync them across devices.</p>

  <form method="POST" class="card mt-8 space-y-4 p-6">
    <input type="hidden" name="redirectTo" value={data.redirectTo} />
    <label class="block">
      <span class="label-mono mb-2 block">Name</span>
      <input class="input" name="name" autocomplete="name" required maxlength="80" placeholder="Your name" />
    </label>
    <label class="block">
      <span class="label-mono mb-2 block">Email</span>
      <input class="input" type="email" name="email" autocomplete="email" required placeholder="you@example.com" />
    </label>
    <label class="block">
      <span class="label-mono mb-2 block">Password</span>
      <input class="input" type="password" name="password" autocomplete="new-password" required minlength="8" placeholder="At least 8 characters" />
      <span class="mt-1 block text-[11px] text-faint">Use at least one letter and one number.</span>
    </label>
    {#if form?.error}<p class="font-mono text-xs text-danger" role="alert">{form.error}</p>{/if}
    <button class="btn btn-primary w-full" type="submit">Create account <ArrowRight size={14} /></button>
    <p class="text-center text-xs text-muted">Already registered? <a href="/auth/signin" class="text-grass hover:underline">Sign in</a></p>
  </form>
</div>
