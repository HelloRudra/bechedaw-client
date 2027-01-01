"use client";

import { Heart, LayoutDashboard, ShoppingBag, Star, Store, User } from "lucide-react";
import RoleGuard from "@/components/RoleGuard";
import DashboardShell, { type NavItem } from "@/components/DashboardShell";

const items: NavItem[] = [
  { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
  { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
  { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
  { href: "/dashboard/user/profile", label: "Profile", icon: User, soon: true },
];

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allow={["user"]}>
      <DashboardShell roleLabel="Buyer" items={items}>{children}</DashboardShell>
    </RoleGuard>
  );
}
