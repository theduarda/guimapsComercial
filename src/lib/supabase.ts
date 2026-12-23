import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { SupabaseConfig } from '../types';

const CONFIG_KEY = 'guimaps-supabase-config-v1';

function normalizeSupabaseUrl(raw: string): string {
  return raw
    .trim()
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/+$/, '');
}

export function getEnvSupabaseConfig(): SupabaseConfig | null {
  const url = normalizeSupabaseUrl((import.meta.env.VITE_SUPABASE_URL as string | undefined) || '');
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';
  if (url && anonKey) return { url, anonKey };
  return null;
}

export function getSavedSupabaseConfig(): SupabaseConfig | null {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SupabaseConfig>;
    if (parsed.url?.trim() && parsed.anonKey?.trim()) {
      return {
        url: normalizeSupabaseUrl(parsed.url),
        anonKey: parsed.anonKey.trim(),
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveSupabaseConfig(config: SupabaseConfig | null): void {
  try {
    if (!config || !config.url.trim() || !config.anonKey.trim()) {
      localStorage.removeItem(CONFIG_KEY);
    } else {
      localStorage.setItem(
        CONFIG_KEY,
        JSON.stringify({
          url: normalizeSupabaseUrl(config.url),
          anonKey: config.anonKey.trim(),
        })
      );
    }
  } catch {
    // ignore
  }
}

export function getActiveSupabaseConfig(): SupabaseConfig | null {
  return getEnvSupabaseConfig() || getSavedSupabaseConfig();
}

export function createSupabaseClientFromConfig(config: SupabaseConfig): SupabaseClient {
  return createClient(config.url, config.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

let cachedKey = '';
let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = getActiveSupabaseConfig();
  if (!cfg) {
    cachedClient = null;
    cachedKey = '';
    return null;
  }
  const key = `${cfg.url}::${cfg.anonKey}`;
  if (cachedClient && cachedKey === key) return cachedClient;
  cachedKey = key;
  cachedClient = createSupabaseClientFromConfig(cfg);
  return cachedClient;
}
