"use client";

import { useParams } from "next/navigation";
import OrderDetail from "@/components/OrderDetail";

export default function SellerPurchaseDetailPage() {
  const { id } = useParams<{ id: string }>();
  return <OrderDetail id={id} listPath="/dashboard/seller/purchases" />;
}
