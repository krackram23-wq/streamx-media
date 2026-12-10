const STORAGE_KEY = 'streamx-pin';
const ATTEMPTS_KEY = 'streamx-pin-attempts';
const LOCKOUT_MS = 30000;
const MAX_ATTEMPTS = 5;
const ITERATIONS = 210000;

function bytesToBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}
function base64ToBytes(b64: string): Uint8Array {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

async function derive(pin: string, salt: Uint8Array, iterations: number): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin) as any, 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt as any, iterations, hash: 'SHA-256' }, key, 256);
  return Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function setPin(pin: string): Promise<void> {
  const salt = crypto.getRandomValues(new Uint8Array(16) as any) as Uint8Array;
  const hash = await derive(pin, salt, ITERATIONS);
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 2, algo: 'PBKDF2', hash: 'SHA-256', iterations: ITERATIONS, salt: bytesToBase64(salt), hashValue: hash }));
  localStorage.removeItem(ATTEMPTS_KEY);
}

export async function verifyPin(pin: string): Promise<boolean> {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return false;
  const attempts = JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || '{"count":0,"until":0}');
  if (Date.now() < attempts.until) return false;
  const rec = JSON.parse(raw);
  let ok = false;
  if (rec.v === 2) {
    ok = (await derive(pin, base64ToBytes(rec.salt), rec.iterations)) === rec.hashValue;
  } else {
    // legacy SHA-256 migration
    const data = new TextEncoder().encode(rec.salt + pin);
    const buf = await crypto.subtle.digest('SHA-256', data);
    const legacy = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    ok = legacy === rec.hash;
    if (ok) await setPin(pin);
  }
  if (ok) {
    localStorage.removeItem(ATTEMPTS_KEY);
  } else {
    const next = { count: attempts.count + 1, until: attempts.count + 1 >= MAX_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0 };
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(next));
  }
  return ok;
}

export function clearPin() { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(ATTEMPTS_KEY); }
export function hasPin(): boolean { return !!localStorage.getItem(STORAGE_KEY); }
export function isLockedOut(): boolean {
  const attempts = JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || '{"count":0,"until":0}');
  return Date.now() < attempts.until;
}
