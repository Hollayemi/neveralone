import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "Never Alone",
  description: "A private place for Christians to speak, find support and grow in faith.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased" data-scroll-behavior="smooth">
      <body>
        <div className="backdrop" aria-hidden />
        {children}
      </body>
    </html>
  );
}
