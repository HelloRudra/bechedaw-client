"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function OrderRedirectPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session) return router.replace("/login");

    const role = session.user.role;
    if (role === "seller") router.replace(`/dashboard/seller/purchases/${id}`);
    else if (role === "admin") router.replace("/dashboard/admin");
    else router.replace(`/dashboard/user/orders/${id}`);
  }, [isPending, session, id, router]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-teal border-t-navy" />
    </div>
  );
}
