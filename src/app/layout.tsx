import type { Metadata } from "next";
import "./globals.css";
import NavigationLoader from "./NavigationLoader";

export const metadata: Metadata = {
  applicationName: "Town Basket",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: { title: "Town Basket", description: "Your Town. More Choices. Better Deals.", images: ["/town-basket-social.svg"], type: "website" },
  twitter: { card: "summary_large_image", title: "Town Basket", description: "Your Town. More Choices. Better Deals.", images: ["/town-basket-social.svg"] },
  title: "Town Basket | Your Town. More Choices. Better Deals.",
  description: "Discover local shops and sellers, explore more variety, and find better deals in your town with Town Basket.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <NavigationLoader />
        {children}
      </body>
    </html>
  );
}
