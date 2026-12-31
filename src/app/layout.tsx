import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import SiteChrome from "@/components/SiteChrome";

const font = Plus_Jakarta_Sans({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Bechedaw.com | Community Buy & Sell Marketplace",
  description: "Buy and sell pre-owned goods with verified sellers, secure payments and community reviews.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${font.className} flex min-h-screen flex-col`}>
        <SiteChrome>{children}</SiteChrome>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: "#EFE8DD", color: "#303841", border: "1px solid #76ABAE" },
          }}
        />
      </body>
    </html>
  );
}