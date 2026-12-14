import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { profile } from "@/content/data";
import "./globals.css";
import "./portfolio.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const inter = Inter({ subsets: ["latin"], variable: "--font-text" });
const description = profile.summary;

export const metadata: Metadata = {
  metadataBase: new URL("https://www.kenshinman.me"),
  title: "Kehinde Orilogbon | Senior Software Engineer",
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: "Kehinde Orilogbon | Senior Software Engineer",
    description,
    images: [{ url: "/portfolio/office.webp", width: 1200, height: 800, alt: "Kehinde's 3D office at dusk" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0b1017" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${inter.variable} antialiased`}>{children}</body>
    </html>
  );
}
