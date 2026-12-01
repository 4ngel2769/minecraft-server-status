import { fail, redirect } from '@sveltejs/kit';
import { createUser, findUserByEmail, startSession } from '$lib/server/auth';
import { validateEmail, validatePassword, sanitizeString } from '$lib/validation';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => ({
  redirectTo: url.searchParams.get('redirectTo') ?? '/favorites'
});

export const actions: Actions = {
  default: async ({ request, cookies, url }) => {
    const form = await request.formData();
    const name = sanitizeString(String(form.get('name') ?? ''), 80);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    const redirectTo = String(form.get('redirectTo') ?? url.searchParams.get('redirectTo') ?? '/favorites');

    if (!name) return fail(400, { error: 'Enter your name.', email });
    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) return fail(400, { error: emailCheck.error ?? 'Invalid email.', email });
    const passwordCheck = validatePassword(password);
    if (!passwordCheck.valid) return fail(400, { error: passwordCheck.error ?? 'Invalid password.', email });

    if (await findUserByEmail(email)) return fail(409, { error: 'An account with that email already exists.', email });

    try {
      const user = await createUser(email, name, password);
      await startSession(cookies, user._id);
    } catch (error) {
      const duplicate = error instanceof Error && /E11000|duplicate key/i.test(error.message);
      return fail(409, { error: duplicate ? 'An account with that email already exists.' : 'Could not create your account.', email });
    }
    redirect(303, redirectTo.startsWith('/') ? redirectTo : '/favorites');
  }
};
