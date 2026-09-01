import type { Metadata } from "next";
import "./globals.css";
import "katex/dist/katex.min.css";
import { themeScript } from "@/lib/theme-script";

export const metadata: Metadata = {
  title: "SYNQ",
  description: "Self-hosted research with your own sources and AI models",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans">{children}</body>
    </html>
  );
}
