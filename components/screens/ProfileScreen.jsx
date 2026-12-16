import { PasswordForm } from "@/components/password-form";
import { useState } from "react";
import { ThemeSwitch } from "@/components/identity";
import { LoginAction } from "@/components/login-action";
import { shift } from "@/lib/journal";

export function ProfileScreen({ user, j, commit, events, today }) {
  const [name, setName] = useState(j.prefs.displayName ?? user.fullName ?? "");
  const days = [...events.keys()].filter((d) => d <= today).sort();
  let previous = "",
    current = 0,
    longest = 0;
  for (const day of days) {
    current = previous === shift(day, -1) ? current + 1 : 1;
    longest = Math.max(longest, current);
    previous = day;
  }
  if (previous < shift(today, -1)) current = 0;
  return (
    <section className="profileSheet">
      <header>
        {user.picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.picture}
            alt=""
            width="64"
            height="64"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="initial">
            {(j.prefs.displayName || user.fullName || user.email)
              .slice(0, 1)
              .toUpperCase()}
          </span>
        )}
        <div>
          <h2>{j.prefs.displayName || user.fullName || "My profile"}</h2>
          <p>{user.email}</p>
        </div>
      </header>
      <div className="glance">
        <span>
          Active days<b>{days.length}</b>
        </span>
        <span>
          Current streak<b>{current} days</b>
        </span>
        <span>
          Longest streak<b>{longest} days</b>
        </span>
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await commit({
            ...j,
            prefs: { ...j.prefs, displayName: name.trim() },
          });
        }}
      >
        <label className="field">
          <span>Display name</span>
          <input
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button className="action">Save name</button>
      </form>
      {user.method === "google" && <details><summary>Link a password account</summary><p>First create and verify a password account with the same email. Link it before adding entries to that account.</p><PasswordForm mode="link" /></details>}
      <ThemeSwitch settings />
      <LoginAction signedIn />
    </section>
  );
}
