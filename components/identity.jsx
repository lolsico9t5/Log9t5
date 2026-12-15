"use client";
import { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { ThemeProvider, useTheme } from "next-themes";
export function AppearanceProvider({ children }) {
  return (
    <ThemeProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      storageKey="upa-appearance-v1"
    >
      {children}
    </ThemeProvider>
  );
}
export function ThemeSwitch({ settings = false }) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [ready, setReady] = useState(false);
  // Wait for the browser theme before showing the selected icon.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setReady(true), []);
  if (settings)
    return (
      <label className="field">
        <span>Appearance on this device</span>
        <select
          value={ready ? theme : "system"}
          onChange={(e) => setTheme(e.target.value)}
        >
          <option value="system">Follow device</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
    );
  const dark = ready && resolvedTheme === "dark";
  return (
    <button
      type="button"
      className="themeSwitch"
      aria-label={dark ? "Use light mode" : "Use dark mode"}
      title={dark ? "Use light mode" : "Use dark mode"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {!ready ? (
        <Monitor size={18} />
      ) : dark ? (
        <Sun size={18} />
      ) : (
        <Moon size={18} />
      )}
    </button>
  );
}
export function Logomark({ animated = false }) {
  return (
    <svg className={"upaMark" + (animated ? " animatedMark" : "")} width="42" height="42" viewBox="0 0 64 64" aria-hidden="true">
      <image href="/icons/journal-mark.svg" width="64" height="64" />
    </svg>
  );
}
export function Wordmark({ home = false }) {
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages -- The journal uses native hash navigation.
    <a
      href="/#Today"
      className={"wordmark" + (home ? " coverWordmark" : "")}
      aria-label="UPA home"
    >
      <Logomark animated={home} />
      <svg
        className="upaLettering"
        viewBox="0 0 82 33"
        width="63"
        height="26"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M1 2h8v18.2c0 4.6 1.8 6.8 5.6 6.8s5.9-2.2 5.9-6.8V2h6.9v18.4C27.4 28.8 22.8 33 14.4 33 6 33 1 28.6 1 20.4z" />
        <path
          fillRule="evenodd"
          d="M31.5 2h12.3c7.7 0 12.2 3.5 12.2 9.8 0 6.6-4.8 10.4-12.2 10.4h-4.5V32h-7.8zm7.8 5.9v8.4h4.2c3.1 0 4.8-1.6 4.8-4.3s-1.6-4.1-4.8-4.1z"
        />
        <path
          fillRule="evenodd"
          d="M63.7 2h7L82 32h-8.2l-1.9-5.8H61.7l-2 5.8h-7.6zm-.2 18.6h6.6l-3.2-10.2z"
        />
      </svg>
    </a>
  );
}
