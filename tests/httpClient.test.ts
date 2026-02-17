import { HttpClient } from "../src/httpClient";
import { OAuth2Token } from "../src/tokens";
import { describe, test, expect } from "vitest";

describe("HttpClient OAuth2 behavior", () => {
  test("api=true sets Authorization header when token is valid", () => {
    const c = new HttpClient();
    c.oauth2Token = new OAuth2Token("ok", Math.floor(Date.now() / 1000) + 3600);

    const resp = c.request("GET", "/me", { api: true });

    expect(resp.headers.Authorization).toBe("Bearer ok");
  });

  test("api=true refreshes when token is missing", () => {
    const c = new HttpClient();
    c.oauth2Token = null;

    const resp = c.request("GET", "/me", { api: true });

    expect(resp.headers.Authorization).toBe("Bearer fresh-token");
  });

  test("api=true refreshes when token is a plain object (bug reproduction)", () => {
    // A plain object is truthy, so the original `!this.oauth2Token` guard
    // was false. And `instanceof OAuth2Token` was also false, so the whole
  
    const c = new HttpClient();
    c.oauth2Token = { accessToken: "stale", expiresAt: 0 };

    const resp = c.request("GET", "/me", { api: true });

    expect(resp.headers.Authorization).toBe("Bearer fresh-token");
  });

  test("api=true refreshes when token is expired", () => {
    const c = new HttpClient();
    c.oauth2Token = new OAuth2Token("expired-token", 1); // far in the past

    const resp = c.request("GET", "/me", { api: true });

    expect(resp.headers.Authorization).toBe("Bearer fresh-token");
  });

  test("api=false does not set Authorization header", () => {
    const c = new HttpClient();
    c.oauth2Token = new OAuth2Token("ok", Math.floor(Date.now() / 1000) + 3600);

    const resp = c.request("GET", "/public", { api: false });

    expect(resp.headers.Authorization).toBeUndefined();
  });

  test("api=false does not trigger a refresh even when token is missing", () => {
    const c = new HttpClient();
    c.oauth2Token = null;

    c.request("GET", "/public", { api: false });

    expect(c.oauth2Token).toBeNull();
  });

  test("returns correct method and path", () => {
    const c = new HttpClient();
    const resp = c.request("POST", "/data");

    expect(resp.method).toBe("POST");
    expect(resp.path).toBe("/data");
  });

  test("caller-supplied headers are preserved alongside Authorization", () => {
    const c = new HttpClient();
    c.oauth2Token = new OAuth2Token("tok", Math.floor(Date.now() / 1000) + 3600);

    const resp = c.request("GET", "/me", {
      api: true,
      headers: { "X-Custom": "value" },
    });

    expect(resp.headers["X-Custom"]).toBe("value");
    expect(resp.headers.Authorization).toBe("Bearer tok");
  });
});