import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Data Story | Scrollytelling Analytics",
  description:
    "Upload your data and get an interactive, scrollable story with insights, charts, and natural language analysis. No coding required.",
};

// Runs before React hydration to set the correct theme and avoid flash
const themeScript = `
(function () {
  try {
    var t = localStorage.getItem('data-story-theme');
    if (t === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    }
    // Dark is the default (no attribute needed)
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Inline theme initialiser — must run before first paint */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${inter.variable} antialiased`}>{children}</body>
    </html>
  );
}
