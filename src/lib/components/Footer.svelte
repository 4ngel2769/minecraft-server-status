<script lang="ts">
  import { Github } from 'lucide-svelte';
</script>

<footer class="mt-24 border-t border-line">
  <div class="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <p class="font-mono text-xs font-bold tracking-[0.16em] text-grass">BLOCKWATCH / v3</p>
      <p class="mt-2 text-sm text-muted">Server status and MOTD tools for Minecraft players and owners.</p>
    </div>
    <div class="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-muted">
      <a href="/docs" class="hover:text-grass">Docs</a>
      <a href="/docs/api" class="hover:text-grass">API</a>
      <a href="/privacy" class="hover:text-grass">Privacy</a>
      <a href="/terms" class="hover:text-grass">Terms</a>
      <a
        href="https://github.com/4ngel2769/minecraft-server-status"
        target="_blank"
        rel="noreferrer"
        class="inline-flex items-center gap-1 hover:text-grass"
        aria-label="GitHub repository"
      >
        <Github size={13} /> Source
      </a>
    </div>
  </div>
</footer>
