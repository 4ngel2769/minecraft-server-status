import { fail, redirect } from '@sveltejs/kit';
import { findUserByEmail, startSession, verifyPassword } from '$lib/server/auth';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => ({
  redirectTo: url.searchParams.get('redirectTo') ?? '/favorites'
});

export const actions: Actions = {
  default: async ({ request, cookies, url }) => {
    const form = await request.formData();
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    const redirectTo = String(form.get('redirectTo') ?? url.searchParams.get('redirectTo') ?? '/favorites');

    if (!email || !password) return fail(400, { error: 'Enter your email and password.', email });

    const user = await findUserByEmail(email);
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return fail(400, { error: 'Invalid email or password.', email });
    }

    await startSession(cookies, user._id);
    redirect(303, redirectTo.startsWith('/') ? redirectTo : '/favorites');
  }
};
