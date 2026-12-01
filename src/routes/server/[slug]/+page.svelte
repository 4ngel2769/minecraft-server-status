<script lang="ts">
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import {
    Activity, AlertTriangle, ArrowLeft, Clock, Copy, Globe2, Heart,
    RefreshCw, Server as ServerIcon, ShieldCheck, Users
  } from 'lucide-svelte';
  import CopyButton from '$lib/components/CopyButton.svelte';
  import Metric from '$lib/components/Metric.svelte';
  import MotdPreview from '$lib/components/MotdPreview.svelte';
  import StatusPill from '$lib/components/StatusPill.svelte';
  import TurnstileWidget from '$lib/components/TurnstileWidget.svelte';
  import { parseAddress } from '$lib/address';
  import { recordRecent } from '$lib/stores/recent';
  import { toast } from '$lib/stores/toast';
  import type { StatusResponse } from '$lib/types';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  let override = $state<StatusResponse | null>(null);
  let refreshing = $state(false);
  let saving = $state(false);
  let turnstileToken = $state('');
  const response = $derived(override ?? data.result);
  const shareUrl = $derived(typeof window === 'undefined' ? '' : window.location.href);

  $effect(() => {
    data.slug;
    data.edition;
    override = null;
  });

  onMount(() => {
    if (response.success) {
      recordRecent({ slug: data.slug, host: response.server.host, port: response.server.port, edition: response.server.edition });
    }
  });

  async function refresh() {
    refreshing = true;
    try {
      const res = await fetch('/api/status', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ address: data.slug, edition: data.edition, turnstileToken })
      });
      const result = (await res.json()) as StatusResponse;
      override = result;
      if (!result.success) toast('Could not refresh', result.error.message, 'error');
    } catch {
      toast('Could not refresh', 'The request failed. Try again.', 'error');
    } finally {
      refreshing = false;
    }
  }

  async function save() {
    if (!data.user) {
      await goto(`/auth/signin?redirectTo=${encodeURIComponent(`/server/${data.slug}`)}`);
      return;
    }
    const parsed = parseAddress(data.slug, data.edition);
    saving = true;
    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ address: `${parsed.host}:${parsed.port}`, edition: data.edition })
      });
      if (res.ok) toast('Saved', 'Server added to your saved list.', 'success');
      else {
        const body = (await res.json()) as { message?: string };
        toast('Not saved', body.message ?? 'It may already be saved.', 'error');
      }
    } catch {
      toast('Not saved', 'The request failed.', 'error');
    } finally {
      saving = false;
    }
  }
</script>

<svelte:head>
  <title>{data.slug} · Blockwatch</title>
</svelte:head>

<div class="mx-auto max-w-6xl px-5 py-10">
  <a href="/" class="inline-flex items-center gap-2 font-mono text-xs text-muted hover:text-grass">
    <ArrowLeft size={14} /> Back to status
  </a>

  {#if response.success}
    {@const server = response.server}
    <section class="fade-up card mt-6 overflow-hidden">
      <div class="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div class="flex min-w-0 items-center gap-4">
          {#if server.icon}
            <img src={server.icon} alt="Server icon" class="h-16 w-16 shrink-0 rounded-lg border border-line object-cover" />
          {:else}
            <div class="grid h-16 w-16 shrink-0 place-items-center rounded-lg border border-line bg-panel-raised text-faint">
              <ServerIcon size={26} />
            </div>
          {/if}
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="truncate font-mono text-xl font-bold sm:text-2xl">{data.slug}</h1>
              <StatusPill online={server.online} />
              {#if server.diagnostics.cached}<span class="badge">cached</span>{/if}
            </div>
            <p class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
              <span class="inline-flex items-center gap-1"><Globe2 size={12} /> {server.edition}</span>
              {#if server.version}<span>v{server.version}</span>{/if}
              {#if server.software}<span>{server.software}</span>{/if}
              {#if server.ip}<span class="text-faint">{server.ip}</span>{/if}
            </p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button class="btn" onclick={refresh} disabled={refreshing}>
            <RefreshCw size={14} class={refreshing ? 'animate-spin' : ''} /> {refreshing ? 'Checking…' : 'Refresh'}
          </button>
          <button class="btn" onclick={save} disabled={saving}>
            <Heart size={14} /> {saving ? 'Saving…' : 'Save'}
          </button>
          <CopyButton text={data.slug} compact />
        </div>
      </div>

      <div class="px-5 pb-5">
        <TurnstileWidget onverify={(token) => (turnstileToken = token)} />
      </div>

      <div class="grid gap-3 border-t border-line bg-ink/30 p-4 sm:grid-cols-4">
        <Metric label="Players" value={`${server.players.online}/${server.players.max}`} tone="grass" hint="online / capacity" />
        <Metric label="Latency" value={server.ping ?? '—'} unit="ms" tone="cyan" hint="API round trip" />
        <Metric label="Protocol" value={server.protocol ?? '—'} tone="violet" hint="network version" />
        <Metric label="Source" value={server.diagnostics.source} tone="gold" hint="status provider" />
      </div>
    </section>

    {#if !server.online}
      <div class="card mt-4 flex items-start gap-3 border-danger/30 p-4 text-sm">
        <AlertTriangle size={18} class="mt-0.5 shrink-0 text-danger" />
        <div>
          <p class="font-semibold">Server appears offline</p>
          <p class="mt-1 text-muted">The address resolved, but no live server responded to the status query. Check the host and port, then refresh.</p>
        </div>
      </div>
    {/if}

    <div class="mt-4 grid gap-4 lg:grid-cols-5">
      <section class="card p-5 lg:col-span-3">
        <h2 class="label-mono mb-3">Message of the day</h2>
        <MotdPreview lines={server.motd?.raw ?? server.motd?.clean ?? []} icon={server.icon} title={data.slug} />
        {#if server.players.list?.length || server.players.sample?.length}
          <h3 class="label-mono mb-3 mt-6">Players online</h3>
          <div class="flex flex-wrap gap-2">
            {#each (server.players.list ?? server.players.sample ?? []).slice(0, 20) as player}
              <span class="badge">{typeof player === 'string' ? player : player.name}</span>
            {/each}
          </div>
        {/if}
      </section>

      <section class="card p-5 lg:col-span-2">
        <h2 class="label-mono mb-4">Diagnostics</h2>
        <dl class="space-y-3 font-mono text-xs">
          <div class="flex justify-between gap-4"><dt class="text-faint">Checked</dt><dd>{new Date(server.diagnostics.fetchedAt).toLocaleString()}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-faint">Cached</dt><dd>{server.diagnostics.cached ? 'yes' : 'no'}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-faint">DNS IP</dt><dd class="truncate">{server.dns.ip ?? '—'}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-faint">SRV</dt><dd class="truncate">{server.dns.srv ? `${server.dns.srv.host}:${server.dns.srv.port}` : '—'}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-faint">Query</dt><dd>{server.diagnostics.queryAvailable ? 'available' : 'unavailable'}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-faint">EULA blocked</dt><dd class={server.diagnostics.eulaBlocked ? 'text-danger' : ''}>{server.diagnostics.eulaBlocked ? 'yes' : 'no'}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-faint">Mojang blocked</dt><dd>{server.diagnostics.mojangBlocked ? 'yes' : 'no'}</dd></div>
        </dl>
        <div class="mt-5 border-t border-line pt-4">
          <p class="label-mono mb-2">Share this check</p>
          <div class="flex gap-2">
            <input class="input font-mono text-xs" readonly value={shareUrl} aria-label="Share URL" />
            <CopyButton text={shareUrl} compact />
          </div>
        </div>
      </section>
    </div>
  {:else}
    <section class="card fade-up mt-6 max-w-2xl p-6">
      <div class="flex items-start gap-3">
        <AlertTriangle size={20} class="mt-0.5 shrink-0 text-danger" />
        <div>
          <h1 class="text-lg font-semibold">{response.error.title}</h1>
          <p class="mt-2 text-sm text-muted">{response.error.message}</p>
          <p class="mt-1 text-sm text-faint">{response.error.suggestion}</p>
          <p class="mt-3 font-mono text-[11px] text-faint">code: {response.error.code} · status: {response.error.status}</p>
        </div>
      </div>
      <button class="btn mt-6" onclick={refresh}>Try again</button>
    </section>
  {/if}

  <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] text-faint">
    <span class="inline-flex items-center gap-2"><Activity size={13} /> Live check</span>
    <span class="inline-flex items-center gap-2"><Clock size={13} /> 60s cache</span>
    <span class="inline-flex items-center gap-2"><Users size={13} /> Java + Bedrock</span>
    <span class="inline-flex items-center gap-2"><ShieldCheck size={13} /> Rate limited</span>
  </div>
</div>
