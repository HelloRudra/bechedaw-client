"use client";

import { CreditCard, LayoutDashboard, Package, ShoppingCart, Star, Store, Tags, Users } from "lucide-react";
import RoleGuard from "@/components/RoleGuard";
import DashboardShell, { type NavItem } from "@/components/DashboardShell";

const items: NavItem[] = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/users", label: "Manage Users", icon: Users, soon: true },
  { href: "/dashboard/admin/sellers", label: "Manage Sellers", icon: Store, soon: true },
  { href: "/dashboard/admin/listings", label: "Manage Listings", icon: Package },
  { href: "/dashboard/admin/categories", label: "Categories", icon: Tags, soon: true },
  { href: "/dashboard/admin/orders", label: "Orders", icon: ShoppingCart, soon: true },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard, soon: true },
  { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star, soon: true },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allow={["admin"]}>
      <DashboardShell roleLabel="Admin" items={items}>{children}</DashboardShell>
    </RoleGuard>
  );
}