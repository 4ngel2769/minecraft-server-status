<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import { Bookmark, ExternalLink, Plus, Trash2 } from 'lucide-svelte';
  import EditionToggle from '$lib/components/EditionToggle.svelte';
  import { displayAddress, parseAddress } from '$lib/address';
  import { toast } from '$lib/stores/toast';
  import type { Edition } from '$lib/types';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  let address = $state('');
  let alias = $state('');
  let edition = $state<Edition>('java');
  let adding = $state(false);
  let removing = $state<string | null>(null);

  async function add(event: SubmitEvent) {
    event.preventDefault();
    adding = true;
    try {
      const response = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ address, alias, edition })
      });
      if (!response.ok) {
        const body = (await response.json()) as { message?: string };
        toast('Could not save', body.message ?? 'Check the address.', 'error');
      } else {
        address = '';
        alias = '';
        toast('Saved', 'Server added to your list.', 'success');
        await invalidateAll();
      }
    } catch {
      toast('Could not save', 'The request failed.', 'error');
    } finally {
      adding = false;
    }
  }

  async function remove(id: string) {
    removing = id;
    try {
      const response = await fetch(`/api/favorites?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('failed');
      toast('Removed', 'Server removed from your list.', 'success');
      await invalidateAll();
    } catch {
      toast('Could not remove', 'The request failed.', 'error');
    } finally {
      removing = null;
    }
  }
</script>

<svelte:head><title>Saved servers · Blockwatch</title></svelte:head>

<div class="mx-auto max-w-5xl px-5 py-10">
  <span class="badge badge-accent"><Bookmark size={12} /> Your list</span>
  <h1 class="mt-5 text-3xl font-bold tracking-tight">Saved servers</h1>
  <p class="mt-2 text-sm text-muted">Keep your regular servers one click away. Status is checked live when you open a server.</p>

  <section class="card mt-8 p-5">
    <h2 class="label-mono mb-4">Add a server</h2>
    <form onsubmit={add}>
      <EditionToggle bind:value={edition} />
      <div class="mt-4 grid gap-3 sm:grid-cols-[1.5fr_1fr_auto]">
        <input class="input font-mono text-sm" bind:value={address} placeholder="mc.example.net:25565" aria-label="Server address" />
        <input class="input text-sm" bind:value={alias} placeholder="Alias (optional)" aria-label="Alias" />
        <button class="btn btn-primary" type="submit" disabled={adding || !address.trim()}><Plus size={14} /> {adding ? 'Adding…' : 'Add'}</button>
      </div>
    </form>
  </section>

  {#if data.favorites.length === 0}
    <div class="card mt-5 p-10 text-center">
      <Bookmark size={24} class="mx-auto text-faint" />
      <p class="mt-3 font-semibold">Nothing saved yet</p>
      <p class="mt-1 text-sm text-muted">Add a server above or use the Save button on any status page.</p>
    </div>
  {:else}
    <div class="mt-5 grid gap-3 sm:grid-cols-2">
      {#each data.favorites as favorite (favorite.id)}
        {@const parsed = parseAddress(`${favorite.host}:${favorite.port}`, favorite.edition)}
        <div class="card card-hover flex items-center justify-between gap-4 p-4">
          <div class="min-w-0">
            <p class="truncate font-mono text-sm font-bold">{favorite.alias || displayAddress(parsed)}</p>
            <p class="mt-1 truncate font-mono text-xs text-faint">
              {displayAddress(parsed)} · {favorite.edition}
            </p>
          </div>
          <div class="flex shrink-0 gap-1">
            <a class="btn h-9 w-9 p-0" href="/server/{encodeURIComponent(`${favorite.host}:${favorite.port}`)}{favorite.edition === 'bedrock' ? '?edition=bedrock' : ''}" aria-label="Check {favorite.alias || favorite.host}"><ExternalLink size={15} /></a>
            <button class="btn btn-danger h-9 w-9 p-0" onclick={() => remove(favorite.id)} disabled={removing === favorite.id} aria-label="Remove {favorite.alias || favorite.host}"><Trash2 size={15} /></button>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>
