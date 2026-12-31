"use client";

import { LayoutDashboard, Package, Plus, Receipt, ShoppingBag, User } from "lucide-react";
import RoleGuard from "@/components/RoleGuard";
import SellerGate from "@/components/SellerGate";
import DashboardShell, { type NavItem } from "@/components/DashboardShell";

const items: NavItem[] = [
  { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/seller/listings", label: "My Listings", icon: Package },
  { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: Plus },
  { href: "/dashboard/seller/sales", label: "My Sales", icon: Receipt, soon: true },
  { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingBag, soon: true },
  { href: "/dashboard/seller/profile", label: "Profile", icon: User, soon: true },
];

export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allow={["seller"]}>
      <DashboardShell roleLabel="Seller" items={items}>
        <SellerGate>{children}</SellerGate>
      </DashboardShell>
    </RoleGuard>
  );
}