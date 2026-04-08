import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

// In-memory stores — swap with a database for production
const users = new Map<string, string>(); // email -> hash (empty string = OAuth-only user)
const sessions = new Map<string, string>(); // token -> email
const oauthStates = new Set<string>(); // CSRF state tokens

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function checkPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  const buf = scryptSync(password, salt, 64);
  return timingSafeEqual(buf, Buffer.from(hash, 'hex'));
}

export async function createUser(email: string, password: string): Promise<boolean> {
  if (users.has(email)) return false;
  users.set(email, hashPassword(password));
  return true;
}

export async function verifyPassword(email: string, password: string): Promise<boolean> {
  const stored = users.get(email);
  if (!stored) return false;
  return checkPassword(password, stored);
}

export function createSession(email: string): string {
  const token = randomBytes(32).toString('hex');
  sessions.set(token, email);
  return token;
}

export function getSession(token: string): string | null {
  return sessions.get(token) ?? null;
}

export function destroySession(token: string): void {
  sessions.delete(token);
}

export function createOAuthState(): string {
  const state = randomBytes(32).toString('hex');
  oauthStates.add(state);
  return state;
}

export function verifyOAuthState(state: string): boolean {
  if (!oauthStates.has(state)) return false;
  oauthStates.delete(state);
  return true;
}

export function ensureOAuthUser(email: string): void {
  if (!users.has(email)) {
    users.set(email, '');
  }
}
