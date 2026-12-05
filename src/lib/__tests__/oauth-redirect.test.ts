import { describe, expect, it } from "vitest";

import { parseOAuthRedirect, stripOAuthRedirectParams } from "@/lib/oauth-redirect";

const ORIGIN = "https://cardmagic.example";

describe("parseOAuthRedirect", () => {
  it("ignores URLs without the OAuth marker", () => {
    expect(parseOAuthRedirect(`${ORIGIN}/`)).toEqual({ status: "none" });
    expect(parseOAuthRedirect(`${ORIGIN}/?account=password-recovery`)).toEqual({ status: "none" });
    expect(parseOAuthRedirect(`${ORIGIN}/#access_token=abc`)).toEqual({ status: "none" });
  });

  it("ignores unparseable input (native has no location)", () => {
    expect(parseOAuthRedirect("")).toEqual({ status: "none" });
  });

  it("reports a pending sign-in when tokens arrive in the fragment", () => {
    expect(parseOAuthRedirect(`${ORIGIN}/?account=oauth#access_token=abc&refresh_token=def`)).toEqual({
      status: "pending",
    });
  });

  it("surfaces the provider error from the query string", () => {
    expect(
      parseOAuthRedirect(`${ORIGIN}/?account=oauth&error=access_denied&error_description=User+denied+access`),
    ).toEqual({ status: "error", message: "User denied access" });
  });

  it("surfaces the provider error from the fragment", () => {
    expect(
      parseOAuthRedirect(`${ORIGIN}/?account=oauth#error=server_error&error_description=Unable%20to%20exchange%20code`),
    ).toEqual({ status: "error", message: "Unable to exchange code" });
  });

  it("falls back to a generic message when the error has no description", () => {
    const result = parseOAuthRedirect(`${ORIGIN}/?account=oauth&error=access_denied`);
    expect(result.status).toBe("error");
    expect(result).toHaveProperty("message", "Sign-in was cancelled or could not be completed.");
  });
});

describe("stripOAuthRedirectParams", () => {
  it("removes the marker but keeps unrelated params and the token fragment", () => {
    expect(stripOAuthRedirectParams(`${ORIGIN}/?account=oauth&invite=xyz#access_token=abc`)).toBe(
      `${ORIGIN}/?invite=xyz#access_token=abc`,
    );
  });

  it("removes error params from both the query string and the fragment", () => {
    expect(
      stripOAuthRedirectParams(
        `${ORIGIN}/?account=oauth&error=access_denied&error_code=x&error_description=Nope#error=access_denied`,
      ),
    ).toBe(`${ORIGIN}/`);
  });

  it("returns unparseable input unchanged", () => {
    expect(stripOAuthRedirectParams("")).toBe("");
  });
});
