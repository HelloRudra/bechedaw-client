"use client";

import { authClient } from "./auth-client";

// Where "Start Selling" should lead, depending on who is looking
export function useSellHref() {
  const { data: session } = authClient.useSession();
  if (!session) return "/register";

  const role = session.user.role;
  if (role === "seller") return "/dashboard/seller/listings/create";
  if (role === "admin") return "/dashboard/admin";
  return "/dashboard/user/become-seller";
}
