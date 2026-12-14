import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Town Market | Your Local Marketplace",
  description: "Discover nearby shops, explore products, and order locally.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
