"use client";
import { useState } from "react";

export function LoginAction({ signedIn, mode = "login" }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit() {
    setBusy(true);
    setError("");
    try {
      if (signedIn) {
        const response = await fetch("/api/auth/signout", { method: "GET", redirect: "manual" });
        if (response.type === "opaqueredirect" || response.ok || response.status === 0) {
          window.location.assign("/login");
          return;
        }
        throw Error();
      }
      const intent = await fetch("/api/account/google-intent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mode }),
      });
      if (!intent.ok) throw Error();
      const csrf = await fetch("/api/auth/csrf", { cache: "no-store" });
      if (!csrf.ok) throw Error();
      const { csrfToken } = await csrf.json();
      const response = await fetch("/api/auth/signin/google", {
        method: "POST",
        headers: { "X-Auth-Return-Redirect": "1" },
        body: new URLSearchParams({ csrfToken, callbackUrl: mode === "register" ? "/#Today" : "/#Today" }),
      });
      if (!response.ok) throw Error();
      const { url } = await response.json();
      window.location.assign(url);
    } catch {
      setBusy(false);
      setError("Could not start Google verification. Please try again.");
    }
  }
  return <div className="accountActions">
    <button className={signedIn ? "action" : "solidLink"} onClick={submit} disabled={busy}>
      {busy ? "One moment…" : signedIn ? "Sign out" : mode === "register" ? "Create account with Google" : "Continue with Google"}
    </button>
    {error && <p role="alert">{error}</p>}
  </div>;
}
