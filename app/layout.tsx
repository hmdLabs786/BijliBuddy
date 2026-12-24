import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bijli Buddy — Har ghar ke haath mein bijli ka saaf hisaab",
  description:
    "Calm, plain-spoken electricity bill scanner, slab protector, outage tracker, and solar ROI companion for Karachi and all of Pakistan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-background text-on-background font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
