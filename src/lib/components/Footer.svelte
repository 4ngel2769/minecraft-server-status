<script lang="ts">
  import { Heart } from 'lucide-svelte';
</script>

<footer class="relative z-10 mt-24 border-t border-line bg-surface/60">
  <div class="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <p class="font-pixel text-xs text-grass">BLOCKWATCH v2</p>
      <p class="mt-2 text-sm text-muted">Server status and MOTD tools for Minecraft players and server owners.</p>
    </div>
    <div class="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-muted">
      <a href="/docs" class="hover:text-grass">API Docs</a>
      <a href="/privacy" class="hover:text-grass">Privacy</a>
      <a href="/terms" class="hover:text-grass">Terms</a>
      <span class="flex items-center gap-1"><Heart size={12} /> Built for the community</span>
    </div>
  </div>
</footer>
