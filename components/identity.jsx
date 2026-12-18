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
  if (settings) {
    const selected = ready ? theme : "system";
    return (
      <fieldset className="appearanceField">
        <legend>Appearance on this device</legend>
        <div className="appearanceChoices">
          {[
            ["system", "Follow device"],
            ["light", "Light"],
            ["dark", "Dark"],
          ].map(([value, label]) => (
            <label
              className={selected === value ? "selected" : ""}
              key={value}
            >
              <input
                type="radio"
                name="appearance-theme"
                value={value}
                checked={selected === value}
                onChange={() => setTheme(value)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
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
    <svg className={"upaMark" + (animated ? " animatedMark" : "")} width="46" height="32" viewBox="222 233 851 535" aria-hidden="true">
      <use href="/icons/log95.svg#mark" />
    </svg>
  );
}
export function Wordmark({ home = false }) {
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages -- The journal uses native hash navigation.
    <a href="/#Today" className={"wordmark" + (home ? " coverWordmark" : "")} aria-label="Log95 home">
      <Logomark animated={home} />
      <span className="brandName">Log<span>95</span></span>
    </a>
  );
}
