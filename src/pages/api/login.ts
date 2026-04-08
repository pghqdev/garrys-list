import type { APIRoute } from 'astro';
import { createSession, verifyPassword } from '../../lib/auth';

export const POST: APIRoute = async ({ request, cookies }) => {
  const form = await request.formData();
  const email = form.get('email') as string;
  const password = form.get('password') as string;

  if (!email || !password) {
    return new Response('Missing fields', { status: 400 });
  }

  const valid = await verifyPassword(email, password);
  if (!valid) {
    return new Response(null, { status: 303, headers: { Location: '/login?error=1' } });
  }

  const token = createSession(email);
  cookies.set('session', token, { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 7 });

  return new Response(null, { status: 303, headers: { Location: '/' } });
};
