"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function RoleGuard({
  allow,
  children,
}: {
  allow: string[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const blocked = !!session && !allow.includes(session.user.role);

  useEffect(() => {
    if (isPending) return; // wait: never redirect while the session is still loading
    if (!session) router.replace("/login");
    else if (blocked) router.replace("/unauthorized");
  }, [isPending, session, blocked, router]);

  if (isPending || !session || blocked) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-teal border-t-navy" />
      </div>
    );
  }

  return <>{children}</>;
}