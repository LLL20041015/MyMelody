import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import ScrollBoundaryLock from "@/components/ScrollBoundaryLock";
import WelcomeStrip from "@/components/WelcomeStrip";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MyMelody",
  description: "Lulei 的个人主页 · 经历、想法与记录",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ScrollBoundaryLock />
        <WelcomeStrip />
        {children}
      </body>
    </html>
  );
}
