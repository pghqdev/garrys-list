import type { APIRoute } from 'astro';
import { destroySession } from '../../lib/auth';

export const POST: APIRoute = async ({ cookies }) => {
  const token = cookies.get('session')?.value;
  if (token) destroySession(token);
  cookies.delete('session', { path: '/' });
  return new Response(null, { status: 303, headers: { Location: '/' } });
};
