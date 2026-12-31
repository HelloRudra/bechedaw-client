"use client";

import Link from "next/link";
import { Ban, Clock } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function SellerGate({ children }: { children: React.ReactNode }) {
  const { data: session } = authClient.useSession();
  const status = session?.user.sellerStatus;

  if (status === "approved") return <>{children}</>;

  const rejected = status === "rejected";
  const Icon = rejected ? Ban : Clock;

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-teal bg-cream p-8 text-center">
      <Icon className="mx-auto text-plum" size={48} />
      <h1 className="mt-4 text-2xl font-bold text-navy">
        {rejected ? "Seller application rejected" : "Your seller account is pending approval"}
      </h1>
      <p className="mt-2 text-charcoal">
        {rejected
          ? "Your seller application was not approved. You can still browse and buy on Bechedaw.com."
          : "An admin is reviewing your account. You will be able to create listings as soon as it is approved."}
      </p>
      <Link href="/" className="btn-primary mt-6">Back to home</Link>
    </div>
  );
}