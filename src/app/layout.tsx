import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geist = localFont({ src: "./fonts/geist-latin.woff2", weight: "100 900", display: "swap" });
export const metadata: Metadata = {
  metadataBase: new URL("https://rizin.si"),
  title: "Muhammed Rizin Azeez · Full-stack engineer",
  description: "Engineering work, systems and independent projects by Muhammed Rizin Azeez in Kannur, Kerala.",
};

const restoreTheme = `try { document.documentElement.dataset.theme = localStorage.getItem("portfolio-theme") === "dark" ? "dark" : "light" } catch {}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: restoreTheme }} /></head>
    <body className={geist.className}><a className="skip" href="#main">Skip to content</a>{children}</body>
  </html>;
}
