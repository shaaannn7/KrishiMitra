import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: "KrishiMitra - Smart Farming Platform",
  description: "Empowering Indian Farmers with AI Insights, Live Mandi Prices, Weather and crop disease detection.",
};

export const viewport: Viewport = {
  themeColor: '#0A0F0D',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn(inter.variable, "h-full")}
      suppressHydrationWarning
    >
      <body className={cn(inter.variable, "font-sans antialiased bg-[#0A0F0D] text-[#F0EDE8] min-h-full flex flex-col")}>
        <svg style={{ display: 'none' }} aria-hidden="true">
          <filter id="displacement-map">
            <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="30" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
