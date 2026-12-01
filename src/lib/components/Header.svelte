<script lang="ts">
  import { page } from '$app/state';
  import { Github, LogOut, Menu, X } from 'lucide-svelte';
  import Brand from './Brand.svelte';
  import ThemeToggle from './ThemeToggle.svelte';
  import type { SessionUser } from '$lib/types';

  interface Props {
    user?: SessionUser | null;
  }
  let { user = null }: Props = $props();

  const links = [
    { href: '/', label: 'Status' },
    { href: '/motd', label: 'MOTD Studio' },
    { href: '/favorites', label: 'Saved' },
    { href: '/docs', label: 'Docs' }
  ];

  let open = $state(false);

  function isActive(href: string): boolean {
    return href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);
  }
</script>

<header class="sticky top-0 z-40 border-b border-line bg-ink/80 backdrop-blur-xl">
  <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
    <Brand />

    <nav class="hidden items-center gap-1 md:flex" aria-label="Main navigation">
      {#each links as link (link.href)}
        <a
          href={link.href}
          class="rounded-lg border px-3 py-2 font-mono text-xs transition-colors {isActive(link.href)
            ? 'border-line-bright bg-panel-raised text-grass'
            : 'border-transparent text-muted hover:border-line hover:text-text'}"
        >
          {link.label}
        </a>
      {/each}
    </nav>

    <div class="flex items-center gap-2">
      <ThemeToggle />
      <a
        href="https://github.com/4ngel2769/minecraft-server-status"
        target="_blank"
        rel="noreferrer"
        class="btn btn-ghost hidden h-9 w-9 p-0 sm:inline-flex"
        aria-label="GitHub repository"
      >
        <Github size={16} />
      </a>
      {#if user}
        <span class="hidden max-w-32 truncate font-mono text-xs text-muted sm:block">{user.name}</span>
        <form method="POST" action="/auth/signout">
          <button class="btn btn-ghost h-9 w-9 p-0" title="Sign out" aria-label="Sign out">
            <LogOut size={16} />
          </button>
        </form>
      {:else}
        <a href="/auth/signin" class="btn btn-primary h-9 px-3">Sign in</a>
      {/if}
      <button
        class="btn btn-ghost h-9 w-9 p-0 md:hidden"
        onclick={() => (open = !open)}
        aria-label="Toggle menu"
        aria-expanded={open}
      >
        {#if open}<X size={18} />{:else}<Menu size={18} />{/if}
      </button>
    </div>
  </div>

  {#if open}
    <nav class="border-t border-line bg-panel px-5 py-3 md:hidden" aria-label="Mobile navigation">
      {#each links as link (link.href)}
        <a
          href={link.href}
          onclick={() => (open = false)}
          class="block border-b border-line py-3 font-mono text-sm {isActive(link.href) ? 'text-grass' : 'text-muted'}"
        >
          {link.label}
        </a>
      {/each}
    </nav>
  {/if}
</header>
