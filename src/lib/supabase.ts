import "react-native-url-polyfill/auto";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

import { OAUTH_REDIRECT_ACCOUNT_ACTION } from "@/lib/oauth-redirect";

const DEFAULT_SUPABASE_URL = "https://hspnzjvqozjphuhkknam.supabase.co";
const DEFAULT_SUPABASE_ANON_KEY = "sb_publishable_w6H4ajxE43X4aBu9GjVaUA_CoMB_HuG";
const DEFAULT_SITE_URL = "https://cardmagic.craftsmannsoftware.com";

export const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? DEFAULT_SUPABASE_URL;
export const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? DEFAULT_SUPABASE_ANON_KEY;
const siteUrl = process.env.EXPO_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const authRedirectUrl = siteUrl.replace(/\/$/, "");

// Auth emails and OAuth providers return to the origin the flow started on (production, beta,
// or localhost), tagged with an `account` action that App.tsx reads on load.
function getAccountRedirectUrl(accountAction: string): string {
  const baseUrl =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : authRedirectUrl;
  const url = new URL(baseUrl);
  url.pathname = "/";
  url.search = "";
  url.hash = "";
  url.searchParams.set("account", accountAction);
  return url.toString();
}

export function getAuthPasswordRecoveryRedirectUrl(): string {
  return getAccountRedirectUrl("password-recovery");
}

export function getAuthOAuthRedirectUrl(): string {
  return getAccountRedirectUrl(OAUTH_REDIRECT_ACCOUNT_ACTION);
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === "web",
      },
    })
  : null;
