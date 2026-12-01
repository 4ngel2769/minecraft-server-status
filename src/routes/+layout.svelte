<script lang="ts">
  import '../app.css';
  import Footer from '$lib/components/Footer.svelte';
  import Header from '$lib/components/Header.svelte';
  import ToastHost from '$lib/components/ToastHost.svelte';
  import type { LayoutData } from './$types';

  let { children, data }: { children: import('svelte').Snippet; data: LayoutData } = $props();
</script>

<div class="flex min-h-screen flex-col">
  <Header user={data.user} />
  <main class="mx-auto w-full max-w-6xl flex-1 px-5 pb-4 pt-10">
    {@render children()}
  </main>
  <Footer />
</div>
<ToastHost />
