import type { APIRoute } from 'astro';
import { createUser, createSession } from '../../lib/auth';

export const POST: APIRoute = async ({ request, cookies }) => {
  const form = await request.formData();
  const email = form.get('email') as string;
  const password = form.get('password') as string;

  if (!email || !password) {
    return new Response('Missing fields', { status: 400 });
  }

  const ok = await createUser(email, password);
  if (!ok) {
    return new Response(null, { status: 303, headers: { Location: '/signup?error=1' } });
  }

  const token = createSession(email);
  cookies.set('session', token, { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 7 });

  return new Response(null, { status: 303, headers: { Location: '/' } });
};
