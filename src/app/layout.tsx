import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ClientBody from "./ClientBody";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Turismo GO 🗺️ Colombia",
  description: "Explora Colombia, gana puntos y canjea recompensas reales",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
      </head>
      <body suppressHydrationWarning className="antialiased">
        <SessionProvider>
          <ClientBody>{children}</ClientBody>
          <Toaster
            position="top-center"
            richColors
            expand
            duration={3000}
          />
        </SessionProvider>
      </body>
    </html>
  );
}
