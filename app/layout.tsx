import type { Metadata, Viewport } from "next";
import { ServiceWorker } from "@/components/install";
import "@fontsource-variable/inter";
import "@fontsource/cormorant-garamond/latin-600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Never Alone",
  description: "A private place for Christians to speak, find support and grow in faith.",
  appleWebApp: { capable: true, title: "Never Alone", statusBarStyle: "black-translucent" },
  icons: { apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#0f1111" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased" data-scroll-behavior="smooth">
      <body>
        <div className="backdrop" aria-hidden />
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
