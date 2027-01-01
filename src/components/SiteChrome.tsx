"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AssistantWidget from "./AssistantWidget";

// Shows its children on public pages only. Dashboards bring their own header.
function PublicOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/dashboard")) return null;
  return <>{children}</>;
}

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="h-16 bg-navy" />}>
        <PublicOnly>
          <Navbar />
        </PublicOnly>
      </Suspense>

      <div className="flex-1">{children}</div>

      <Suspense fallback={null}>
        <PublicOnly>
          <Footer />
          <AssistantWidget />
        </PublicOnly>
      </Suspense>
    </>
  );
}
