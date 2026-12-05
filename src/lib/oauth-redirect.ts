// Pure helpers for the OAuth (Apple/Google) return leg. Supabase redirects back to
// `/?account=oauth`; on success the session tokens arrive in the URL fragment (implicit
// grant, consumed by supabase-js), on failure `error_description` is set in the query
// string and/or the fragment.

export const OAUTH_REDIRECT_ACCOUNT_ACTION = "oauth";

export type OAuthRedirectResult =
  | { status: "none" }
  | { status: "pending" }
  | { status: "error"; message: string };

const OAUTH_ERROR_PARAMS = ["error", "error_code", "error_description"];
const OAUTH_FALLBACK_ERROR_MESSAGE = "Sign-in was cancelled or could not be completed.";

function parseUrl(href: string): URL | null {
  try {
    return new URL(href);
  } catch {
    return null;
  }
}

export function parseOAuthRedirect(href: string): OAuthRedirectResult {
  const url = parseUrl(href);

  if (!url || url.searchParams.get("account") !== OAUTH_REDIRECT_ACCOUNT_ACTION) {
    return { status: "none" };
  }

  const fragmentParams = new URLSearchParams(url.hash.replace(/^#/, ""));
  const hasError = OAUTH_ERROR_PARAMS.some((name) => url.searchParams.has(name) || fragmentParams.has(name));

  if (!hasError) {
    return { status: "pending" };
  }

  const description = url.searchParams.get("error_description") ?? fragmentParams.get("error_description");

  return { status: "error", message: description?.trim() || OAUTH_FALLBACK_ERROR_MESSAGE };
}

// Removes the OAuth marker and error params so a reload does not replay the result. A
// token-bearing fragment is left untouched because supabase-js may not have consumed it yet.
export function stripOAuthRedirectParams(href: string): string {
  const url = parseUrl(href);

  if (!url) {
    return href;
  }

  url.searchParams.delete("account");
  OAUTH_ERROR_PARAMS.forEach((name) => url.searchParams.delete(name));

  if (new URLSearchParams(url.hash.replace(/^#/, "")).has("error")) {
    url.hash = "";
  }

  return url.toString();
}
