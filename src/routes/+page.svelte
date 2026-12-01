<script lang="ts">
  import { goto } from '$app/navigation';
  import { ArrowRight, BookOpen, Database, Heart, Radio, Search, Sparkles, Zap } from 'lucide-svelte';
  import EditionToggle from '$lib/components/EditionToggle.svelte';
  import { addressToSlug, displayAddress, parseAddress } from '$lib/address';
  import { clearRecent, recent, recordRecent } from '$lib/stores/recent';
  import { validateAddress } from '$lib/validation';
  import type { Edition } from '$lib/types';

  let address = $state('');
  let edition = $state<Edition>('java');
  let error = $state('');
  let busy = $state(false);

  const examples = ['mc.hypixel.net', 'play.cubecraft.net', 'localhost:25565'];

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    error = '';

    const validation = validateAddress(address, edition);
    if (!validation.valid) {
      error = validation.error ?? 'Enter a valid address.';
      return;
    }

    const parsed = parseAddress(address, edition);
    const slug = addressToSlug(parsed);
    busy = true;
    recordRecent({ slug, host: parsed.host, port: parsed.port, edition });
    await goto(`/server/${encodeURIComponent(slug)}${edition === 'bedrock' ? '?edition=bedrock' : ''}`);
  }

  function useExample(value: string) {
    address = value;
    error = '';
  }
</script>

<svelte:head>
  <title>Blockwatch — Minecraft server status</title>
  <meta name="description" content="Check any Minecraft Java or Bedrock server. Live player counts, version, ping, MOTD and a MOTD studio." />
</svelte:head>

<div class="mx-auto max-w-6xl px-5 pb-10 pt-16 sm:pt-24">
  <section class="fade-up text-center">
    <span class="badge badge-accent"><Radio size={12} /> Live server checks</span>
    <h1 class="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-[1.1] tracking-[-0.04em] sm:text-6xl">
      Know if a server is <span class="text-grass">up</span> before you launch.
    </h1>
    <p class="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
      Blockwatch reads the live status of any Minecraft Java or Bedrock server — players, version, latency and the full MOTD — then gives you tools to build your own.
    </p>
  </section>

  <section class="card fade-up mx-auto mt-10 max-w-3xl p-5 sm:p-6" style="animation-delay: .08s">
    <form onsubmit={submit} novalidate>
      <EditionToggle bind:value={edition} />

      <div class="mt-4 flex flex-col gap-2 sm:flex-row">
        <div class="relative flex-1">
          <Search size={16} class="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
          <input
            class="input pl-10 font-mono text-sm"
            type="text"
            bind:value={address}
            placeholder="mc.hypixel.net or 192.168.1.1:25565"
            aria-label="Server address"
            aria-invalid={Boolean(error)}
            data-invalid={Boolean(error)}
            autocomplete="off"
            spellcheck="false"
          />
        </div>
        <button class="btn btn-primary h-[46px] px-5" type="submit" disabled={busy}>
          {busy ? 'Checking…' : 'Check server'} <ArrowRight size={15} />
        </button>
      </div>

      {#if error}
        <p class="mt-3 font-mono text-xs text-danger" role="alert">{error}</p>
      {/if}
    </form>

    <div class="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
      <span class="label-mono mr-1">Try</span>
      {#each examples as example}
        <button class="badge hover:border-grass/50 hover:text-grass" onclick={() => useExample(example)}>{example}</button>
      {/each}
    </div>
  </section>

  {#if $recent.length}
    <section class="mx-auto mt-8 max-w-3xl">
      <div class="mb-3 flex items-center justify-between">
        <h2 class="label-mono">Recent checks</h2>
        <button class="font-mono text-[11px] text-faint hover:text-danger" onclick={clearRecent}>Clear</button>
      </div>
      <div class="grid gap-2 sm:grid-cols-2">
        {#each $recent as item (item.slug)}
          <a href="/server/{encodeURIComponent(item.slug)}{item.edition === 'bedrock' ? '?edition=bedrock' : ''}" class="card card-hover flex items-center justify-between gap-3 px-4 py-3">
            <span class="min-w-0">
              <span class="block truncate font-mono text-sm">{displayAddress({ host: item.host, port: item.port, edition: item.edition })}</span>
              <span class="label-mono">{item.edition}</span>
            </span>
            <ArrowRight size={15} class="shrink-0 text-faint" />
          </a>
        {/each}
      </div>
    </section>
  {/if}

  <section class="mt-20 grid gap-4 md:grid-cols-3">
    <div class="card p-5">
      <div class="grid h-9 w-9 place-items-center rounded-lg bg-grass/10 text-grass"><Zap size={18} /></div>
      <h2 class="mt-4 font-semibold">Live status</h2>
      <p class="mt-2 text-sm leading-relaxed text-muted">Player counts, version, protocol, latency and the rendered MOTD in one view. Results are cached for 60 seconds.</p>
    </div>
    <div class="card p-5">
      <div class="grid h-9 w-9 place-items-center rounded-lg bg-cyan/10 text-cyan"><Sparkles size={18} /></div>
      <h2 class="mt-4 font-semibold">MOTD studio</h2>
      <p class="mt-2 text-sm leading-relaxed text-muted">Build coloured MOTDs with legacy codes, RGB gradients and templates. Export for Vanilla, Spigot, BungeeCord or ServerListPlus.</p>
      <a href="/motd" class="mt-4 inline-flex items-center gap-1 font-mono text-xs text-grass hover:underline">Open studio <ArrowRight size={12} /></a>
    </div>
    <div class="card p-5">
      <div class="grid h-9 w-9 place-items-center rounded-lg bg-violet/10 text-violet"><Heart size={18} /></div>
      <h2 class="mt-4 font-semibold">Saved servers</h2>
      <p class="mt-2 text-sm leading-relaxed text-muted">Sign in to keep a shortlist of your servers and jump back to their status in a click.</p>
      <a href="/favorites" class="mt-4 inline-flex items-center gap-1 font-mono text-xs text-grass hover:underline">View saved <ArrowRight size={12} /></a>
    </div>
  </section>

  <section class="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-mono text-[11px] text-faint">
    <span class="inline-flex items-center gap-2"><Database size={13} /> Java + Bedrock</span>
    <span class="inline-flex items-center gap-2"><Zap size={13} /> 60s cache</span>
    <span class="inline-flex items-center gap-2"><BookOpen size={13} /> Public API</span>
  </section>
</div>
