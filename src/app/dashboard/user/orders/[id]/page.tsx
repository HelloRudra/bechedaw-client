"use client";

import { useParams } from "next/navigation";
import OrderDetail from "@/components/OrderDetail";

export default function UserOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  return <OrderDetail id={id} listPath="/dashboard/user/orders" />;
}
