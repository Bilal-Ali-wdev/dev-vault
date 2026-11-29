// Shared between client and server — parses .env text and maps keys to catalog services.
import { SERVICE_CATALOG } from "@/lib/catalog";

export type EnvPair = { key: string; value: string };

const KEY = /^[A-Za-z_][A-Za-z0-9_]*$/;

/**
 * Parses dotenv-style text the way Vercel's "paste .env" does:
 * `KEY=value`, optional `export ` prefix, `#` comments, single/double/backtick quotes,
 * multi-line double-quoted values with `\n` escapes, and inline ` # comments` on unquoted values.
 * Later duplicates win. Lines that aren't assignments are ignored.
 */
export function parseEnv(text: string): EnvPair[] {
  const out = new Map<string, string>();
  const src = text.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  let i = 0;
  while (i < src.length) {
    const end = src.indexOf("\n", i);
    const line = src.slice(i, end === -1 ? src.length : end);
    i = end === -1 ? src.length : end + 1;

    const m = /^\s*(?:export\s+)?([^=\s#]+)\s*=\s?(.*)$/.exec(line);
    if (!m || !KEY.test(m[1])) continue;
    const key = m[1];
    let rest = m[2].trimStart();
    let value: string;

    const q = rest[0];
    if (q === '"' || q === "'" || q === "`") {
      // A quoted value may span several lines until the matching quote.
      let body = rest.slice(1);
      let close = findClose(body, q);
      while (close === -1 && i < src.length) {
        const e = src.indexOf("\n", i);
        body += "\n" + src.slice(i, e === -1 ? src.length : e);
        i = e === -1 ? src.length : e + 1;
        close = findClose(body, q);
      }
      value = close === -1 ? body : body.slice(0, close);
      if (q === '"') value = value.replace(/\\n/g, "\n").replace(/\\r/g, "\r").replace(/\\t/g, "\t").replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    } else {
      const hash = rest.search(/\s#/);
      if (hash !== -1) rest = rest.slice(0, hash);
      value = rest.trim();
    }
    out.delete(key);
    out.set(key, value);
  }
  return [...out].map(([key, value]) => ({ key, value }));
}

function findClose(s: string, q: string) {
  for (let j = 0; j < s.length; j++) {
    if (s[j] === "\\" && q === '"') j++;
    else if (s[j] === q) return j;
  }
  return -1;
}

/** True when pasted text looks like more than a single bare key — i.e. should be split into rows. */
export function looksLikeEnv(text: string) {
  return /\n/.test(text.trim()) || /^\s*(export\s+)?[A-Za-z_][A-Za-z0-9_]*\s*=/.test(text);
}

/** Value hosts that pin a generic key like DATABASE_URL to a specific provider. */
const HOST_HINTS: [RegExp, string][] = [
  [/\.neon\.tech\b/i, "neon"],
  [/\.supabase\.(co|com)\b|pooler\.supabase/i, "supabase"],
  [/mongodb(\+srv)?:\/\//i, "mongo"],
  [/\.upstash\.io\b/i, "upstash"],
  [/\.sentry\.io\b/i, "sentry"],
  [/cloudinary:\/\//i, "cloudinary"],
  [/smtp\.sendgrid\.net/i, "sendgrid"],
  [/smtp\.resend\.com/i, "resend"],
  [/^sk-(proj-)?[A-Za-z0-9_-]{20,}$/, "openai"],
  [/^(sk|rk|pk)_(live|test)_/, "stripe"],
  [/^re_[A-Za-z0-9]{8,}/, "resend"],
  [/^SG\.[\w-]+\.[\w-]+$/, "sendgrid"],
  [/^phc_/, "posthog"],
];

/** Which catalog service (if any) an env var belongs to — by key name first, then by the shape of its value. */
export function serviceForVar({ key, value }: EnvPair): string | null {
  const k = key.toUpperCase();
  const byKey = SERVICE_CATALOG.find((s) => s.match?.test(k));
  if (byKey) return byKey.id;
  for (const [re, id] of HOST_HINTS) if (re.test(value)) return id;
  return null;
}

/** Groups vars by detected service id. */
export function detectServices(vars: EnvPair[]) {
  const m = new Map<string, string[]>();
  for (const v of vars) {
    const id = serviceForVar(v);
    if (id) m.set(id, [...(m.get(id) ?? []), v.key]);
  }
  return m;
}
