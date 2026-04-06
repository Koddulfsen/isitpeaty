import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Is It Peaty?",
  description:
    "AI-powered evaluation of anything through Ray Peat's bioenergetics framework",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${spaceGrotesk.variable} antialiased bg-[#0e0c08] text-[#f5efe0]`}
        style={{ fontFamily: "var(--font-space-grotesk)" }}
      >
        {children}
      </body>
    </html>
  );
}
