import "./palette.css";
import "./globals.css";
import "./edition.css";
import "./cover.css";
import "./spread.css";
import "./vault.css";
import "./interface.css";
import { AppearanceProvider } from "@/components/identity";
export const metadata = {
  title: "Log95 · Daily journal",
  description:
    "A personal logbook for daily plans, training, meals, water and activity heatmaps.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/icons/log95-tab.svg", sizes: "any", type: "image/svg+xml" },
    ],
    apple: "/icons/log95-180.png",
  },
};
export default function Layout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppearanceProvider>{children}</AppearanceProvider>
      </body>
    </html>
  );
}
