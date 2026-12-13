import type { Metadata } from "next";
import {
  Courier_Prime,
  Oswald,
  Permanent_Marker,
  Shrikhand,
} from "next/font/google";
import "./globals.css";

const shrikhand = Shrikhand({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-shrikhand",
});

const oswald = Oswald({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-oswald",
});

const permanentMarker = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-permanent-marker",
});

const courierPrime = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-courier-prime",
});

export const metadata: Metadata = {
  title: "Riffld",
  description: "Audio guessing game across genres and subgenres.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${shrikhand.variable} ${oswald.variable} ${permanentMarker.variable} ${courierPrime.variable}`}
    >
      <body className="min-h-screen texture-wood text-ink font-label antialiased">
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none -z-10 ambient-lamp animate-lamp-breathe"
        />
        {children}
      </body>
    </html>
  );
}
