import type { APIRoute } from 'astro';
import { verifyOAuthState, ensureOAuthUser, createSession } from '../../../../lib/auth';

export const GET: APIRoute = async ({ url, cookies, redirect }) => {
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const savedState = cookies.get('oauth_state')?.value;

  if (!code || !state || !savedState || !verifyOAuthState(state) || state !== savedState) {
    return redirect('/login?error=1');
  }

  cookies.delete('oauth_state', { path: '/' });

  // Exchange code for tokens
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: import.meta.env.GOOGLE_CLIENT_ID,
      client_secret: import.meta.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: `${import.meta.env.SITE_URL}/api/auth/google/callback`,
      grant_type: 'authorization_code',
    }),
  });

  if (!tokenRes.ok) {
    return redirect('/login?error=1');
  }

  const tokens = await tokenRes.json();

  // Get user info
  const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });

  if (!userRes.ok) {
    return redirect('/login?error=1');
  }

  const user = await userRes.json();
  const email = user.email as string;

  if (!email) {
    return redirect('/login?error=1');
  }

  ensureOAuthUser(email);
  const token = createSession(email);
  cookies.set('session', token, { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 7 });

  return redirect('/');
};
