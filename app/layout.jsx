import "./palette.css";
import "./globals.css";
import "./edition.css";
import "./cover.css";
import "./interface.css";
import { AppearanceProvider } from "@/components/identity";
const title = "Log95 · Daily journal";
const description =
  "A personal logbook for daily plans, training, meals, water and activity heatmaps.";
const preview = {
  url: "/log95-preview.png",
  width: 1200,
  height: 630,
  alt: "Log95 on a phone. Your whole day in one journal.",
};
export const metadata = {
  metadataBase: new URL("https://log95.1step4ward.workers.dev"),
  title,
  description,
  openGraph: {
    type: "website",
    siteName: "Log95",
    url: "/",
    title,
    description,
    images: [preview],
  },
  twitter: { card: "summary_large_image", title, description, images: [preview] },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: { url: "/icons/log95.svg", sizes: "any", type: "image/svg+xml" },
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
