<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/state';
  import { Check, Palette, Sparkles, WandSparkles } from 'lucide-svelte';
  import CopyButton from '$lib/components/CopyButton.svelte';
  import MotdPreview from '$lib/components/MotdPreview.svelte';
  import {
    COLOR_SWATCHES, MOTD_TEMPLATES, centerText, convertToFormat, decodeFromURL,
    encodeForURL, generateGradient, validateMOTD, type ExportFormat
  } from '$lib/motd';

  const styles = [
    { code: '§l', label: 'Bold', cls: 'font-bold' },
    { code: '§o', label: 'Italic', cls: 'italic' },
    { code: '§n', label: 'Underline', cls: 'underline' },
    { code: '§m', label: 'Strike', cls: 'line-through' },
    { code: '§k', label: 'Obfuscated', cls: '' }
  ];
  const formats: ExportFormat[] = ['vanilla', 'spigot', 'bungeecord', 'serverlistplus'];

  let line1 = $state('§6Welcome to §bMy Server');
  let line2 = $state('§aGood luck have fun!');
  let active = $state<'line1' | 'line2'>('line1');
  let format = $state<ExportFormat>('vanilla');
  let gradientText = $state('GRADIENT SERVER');
  let gradientStart = $state('#ff5555');
  let gradientEnd = $state('#55ffff');
  let centered = $state(false);

  const rawLines = $derived([line1, line2]);
  const lines = $derived(rawLines.map((line) => (centered ? centerText(line, 60) : line)));
  const validation = $derived(validateMOTD(lines.join('\n')));
  const exported = $derived(lines.map((line) => convertToFormat(line, format)).join('\n'));
  const shareUrl = $derived(typeof window === 'undefined' ? '' : `${window.location.origin}/motd?m=${encodeForURL(rawLines.join('\n'))}`);

  onMount(() => {
    const shared = page.url.searchParams.get('m');
    if (!shared) return;
    try {
      const text = decodeFromURL(shared);
      const [first = '', second = ''] = text.split('\n');
      line1 = first;
      line2 = second;
    } catch {
      // Ignore malformed share links.
    }
  });

  function insert(code: string) {
    if (active === 'line1') line1 += code;
    else line2 += code;
  }

  function applyTemplate(index: number) {
    const template = MOTD_TEMPLATES[index];
    line1 = template.line1;
    line2 = template.line2;
  }

  function applyGradient() {
    insert(generateGradient(gradientText || 'GRADIENT', gradientStart, gradientEnd));
  }
</script>

<svelte:head>
  <title>MOTD Studio · Blockwatch</title>
  <meta name="description" content="Build and preview Minecraft MOTDs with colours, RGB gradients and templates." />
</svelte:head>

<div class="mx-auto max-w-6xl px-5 py-10">
  <div class="fade-up">
    <span class="badge badge-accent"><Palette size={12} /> MOTD studio</span>
    <h1 class="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Build a server list message</h1>
    <p class="mt-2 max-w-2xl text-sm text-muted">Write two lines, add colour codes, generate a gradient, then copy the result in your server's format.</p>
  </div>

  <div class="mt-8 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
    <section class="card p-5">
      <h2 class="label-mono mb-4">Your MOTD</h2>

      <label class="mb-4 block">
        <span class="label-mono mb-2 block">Line 1</span>
        <input
          class="input font-mono text-sm"
          value={line1}
          oninput={(event) => (line1 = event.currentTarget.value)}
          onfocus={() => (active = 'line1')}
          maxlength="256"
          spellcheck="false"
          placeholder="§6Welcome to §bMy Server"
        />
      </label>
      <label class="mb-4 block">
        <span class="label-mono mb-2 block">Line 2</span>
        <input
          class="input font-mono text-sm"
          value={line2}
          oninput={(event) => (line2 = event.currentTarget.value)}
          onfocus={() => (active = 'line2')}
          maxlength="256"
          spellcheck="false"
          placeholder="§aHave fun!"
        />
      </label>

      <div class="mb-5">
        <p class="label-mono mb-2">Styles</p>
        <div class="flex flex-wrap gap-2">
          {#each styles as style}
            <button class="btn h-8 px-2.5 text-xs {style.cls}" onclick={() => insert(style.code)} title="Insert {style.code}">{style.label}</button>
          {/each}
          <button class="btn btn-danger h-8 px-2.5 text-xs" onclick={() => insert('§r')}>Reset</button>
        </div>
      </div>

      <div class="mb-5">
        <p class="label-mono mb-2">Colours</p>
        <div class="flex flex-wrap gap-2">
          {#each COLOR_SWATCHES as swatch}
            <button
              class="h-7 w-7 rounded-md border border-line transition-transform hover:scale-110"
              style="background: {swatch.hex}"
              onclick={() => insert(`§${swatch.code}`)}
              title="{swatch.name} (§{swatch.code})"
              aria-label="Insert {swatch.name} colour"
            ></button>
          {/each}
        </div>
      </div>

      <div class="inset p-4">
        <p class="label-mono mb-3 flex items-center gap-2"><WandSparkles size={13} /> Gradient generator</p>
        <div class="grid gap-2 sm:grid-cols-2">
          <input class="input font-mono text-xs" bind:value={gradientText} placeholder="Text to gradient" aria-label="Gradient text" />
          <div class="flex gap-2">
            <input type="color" bind:value={gradientStart} class="h-10 w-12 cursor-pointer rounded border border-line bg-transparent" aria-label="Gradient start colour" />
            <input type="color" bind:value={gradientEnd} class="h-10 w-12 cursor-pointer rounded border border-line bg-transparent" aria-label="Gradient end colour" />
            <button class="btn flex-1" onclick={applyGradient}>Apply</button>
          </div>
        </div>
      </div>

      <label class="mt-5 flex items-center gap-3 text-sm text-muted">
        <input type="checkbox" bind:checked={centered} class="h-4 w-4 accent-[#5ce08a]" />
        Pad lines for centre alignment (60 characters)
      </label>
    </section>

    <section class="space-y-5">
      <div class="card p-5">
        <h2 class="label-mono mb-3">Live preview</h2>
        <MotdPreview lines={lines} title="your-server" />
        {#if !validation.valid}
          <ul class="mt-3 space-y-1 font-mono text-[11px] text-danger">
            {#each validation.errors as issue}<li>· {issue}</li>{/each}
          </ul>
        {:else}
          <p class="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-grass"><Check size={12} /> Ready to use</p>
        {/if}
      </div>

      <div class="card p-5">
        <h2 class="label-mono mb-3">Templates</h2>
        <div class="grid gap-2 sm:grid-cols-2">
          {#each MOTD_TEMPLATES as template, index}
            <button class="card card-hover p-3 text-left" onclick={() => applyTemplate(index)}>
              <span class="block font-mono text-xs font-bold">{template.name}</span>
              <span class="mt-1 block text-[11px] text-faint">{template.description}</span>
            </button>
          {/each}
        </div>
      </div>
    </section>
  </div>

  <section class="card mt-5 p-5">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="label-mono mb-3">Export</h2>
        <select class="input max-w-xs font-mono text-xs" bind:value={format} aria-label="Export format">
          {#each formats as option}
            <option value={option}>{option}</option>
          {/each}
        </select>
      </div>
      <div class="flex gap-2">
        <CopyButton text={exported} label="Copy code" />
        <CopyButton text={shareUrl} label="Copy share link" />
      </div>
    </div>
    <textarea class="input mt-4 min-h-28 resize-y font-mono text-xs" readonly value={exported} aria-label="Exported MOTD code"></textarea>
    <input class="input mt-2 font-mono text-xs" readonly value={shareUrl} aria-label="Shareable URL" />
    <p class="mt-2 text-xs text-faint">Paste into <code>server.properties</code>, then restart the server. Share links carry the MOTD in the URL — no account needed.</p>
  </section>

  <p class="mt-6 flex items-center justify-center gap-2 font-mono text-[11px] text-faint"><Sparkles size={13} /> Legacy § codes, &#38;# hex and RGB gradients supported</p>
</div>
