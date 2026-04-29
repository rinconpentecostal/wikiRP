import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: "Rincón Pentecostal",
    template: "%s | Rincón Pentecostal",
  },
  description:
    "Enciclopedia digital colaborativa de la Iglesia Pentecostal Unida de Colombia (IPUC). Historia, líderes, música y misiones.",
  keywords: ["IPUC", "Iglesia Pentecostal Unida de Colombia", "wiki", "pentecostal"],
  alternates: {
    types: { "application/rss+xml": "/feed.xml" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={inter.variable} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
