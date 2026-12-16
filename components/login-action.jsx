"use client";
import { useState } from "react";

export function LoginAction({ signedIn }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit() {
    setBusy(true);
    setError("");
    try {
      const clear = await fetch("/api/account/logout", {
        method: "POST", headers: { "content-type": "application/json" }, body: "{}",
      });
      if (!clear.ok) throw Error();
      const csrf = await fetch("/api/auth/csrf", { cache: "no-store" });
      if (!csrf.ok) throw Error();
      const { csrfToken } = await csrf.json();
      const action = signedIn ? "signout" : "signin/google";
      const response = await fetch("/api/auth/" + action, {
        method: "POST",
        headers: { "X-Auth-Return-Redirect": "1" },
        body: new URLSearchParams({ csrfToken, callbackUrl: signedIn ? "/login" : "/#Today" }),
      });
      if (!response.ok) throw Error();
      const { url } = await response.json();
      window.location.assign(url);
    } catch {
      setBusy(false);
      setError("Could not reach the account service. Please try again.");
    }
  }
  return <div className="accountActions">
    <button className={signedIn ? "action" : "solidLink"} onClick={submit} disabled={busy}>
      {busy ? "One moment…" : signedIn ? "Sign out" : "Continue with Google"}
    </button>
    {error && <p role="alert">{error}</p>}
  </div>;
}
