<script lang="ts">
  import { Moon, Sun } from 'lucide-svelte';
  import { onMount } from 'svelte';

  let dark = $state(true);

  onMount(() => {
    const stored = localStorage.getItem('blockwatch:theme');
    dark = stored ? stored === 'dark' : true;
    apply();
  });

  function apply() {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('blockwatch:theme', dark ? 'dark' : 'light');
  }

  function toggle() {
    dark = !dark;
    apply();
  }
</script>

<button class="btn btn-ghost h-9 w-9 p-0" onclick={toggle} aria-label="Switch to {dark ? 'light' : 'dark'} theme" title="Toggle theme">
  {#if dark}<Sun size={16} />{:else}<Moon size={16} />{/if}
</button>
