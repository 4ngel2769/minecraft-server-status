<script lang="ts">
  import { ShieldCheck } from 'lucide-svelte';
</script>

<svelte:head><title>Privacy · Blockwatch</title></svelte:head>

<article class="prose mx-auto max-w-3xl">
  <span class="badge badge-accent"><ShieldCheck size={12} /> Privacy</span>
  <h1 class="mt-5">Privacy policy</h1>
  <p class="text-sm text-faint">Last updated 1 December 2026</p>

  <h2>What we collect</h2>
  <p>Blockwatch stores the minimum needed to run the service:</p>
  <ul>
    <li>Account email, name and a bcrypt password hash, if you register.</li>
    <li>An opaque session token in an httpOnly cookie while you are signed in.</li>
    <li>Server addresses you choose to save.</li>
    <li>A client IP address held briefly in memory to enforce rate limits. It is not written to a database.</li>
  </ul>
  <p>Recent checks and theme preference live in your browser's local storage. You can clear them at any time.</p>

  <h2>Who receives your data</h2>
  <p>Server lookups go to <code>api.mcstatus.io</code> and, as a fallback, <code>api.mcsrvstat.us</code>. If Cloudflare Turnstile is enabled, tokens are verified with Cloudflare. We do not sell personal data or run advertising trackers.</p>

  <h2>Cookies</h2>
  <p>The only cookie set by Blockwatch is the session cookie. It is marked httpOnly and SameSite=Lax, and Secure in production. Disabling cookies prevents sign-in but leaves status checks and the MOTD studio usable.</p>

  <h2>Retention and deletion</h2>
  <p>Sessions expire after 30 days. Deleting your saved servers removes them from the database. To remove an account and its data, contact the maintainer through the GitHub repository.</p>

  <h2>Security</h2>
  <p>Traffic should be served over HTTPS. Responses set <code>X-Content-Type-Options</code>, <code>Referrer-Policy</code> and <code>X-Frame-Options</code>. MOTD text is escaped before it is rendered as HTML.</p>

  <h2>Changes</h2>
  <p>Material changes to this policy will be published here with a new date.</p>
</article>
