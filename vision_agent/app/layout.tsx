import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI SmartMirror",
  description: "Futuristic AI-powered salon smart mirror dashboard"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
