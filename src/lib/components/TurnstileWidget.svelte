<script lang="ts">
  import { onMount } from 'svelte';
  import { ShieldCheck } from 'lucide-svelte';
  import { publicConfig } from '$lib/config';

  let { onverify }: { onverify: (token: string) => void } = $props();
  let container = $state<HTMLDivElement | undefined>(undefined);

  onMount(() => {
    if (!publicConfig.turnstile.enabled || !publicConfig.turnstile.siteKey) return;
    const turnstileWindow = window as unknown as {
      turnstile?: { render: (el: HTMLElement, options: Record<string, unknown>) => string };
    };

    const render = () => {
      if (!container) return;
      turnstileWindow.turnstile?.render(container, {
        sitekey: publicConfig.turnstile.siteKey,
        callback: (token: string) => onverify(token),
        'expired-callback': () => onverify(''),
        'error-callback': () => onverify(''),
        theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
      });
    };

    if (turnstileWindow.turnstile) {
      render();
    } else {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onload = render;
      document.head.appendChild(script);
    }
  });
</script>

{#if publicConfig.turnstile.enabled && publicConfig.turnstile.siteKey}
  <div class="inset p-4">
    <p class="mb-3 flex items-center gap-2 font-mono text-xs text-muted"><ShieldCheck size={14} /> Bot check required</p>
    <div bind:this={container}></div>
  </div>
{/if}
