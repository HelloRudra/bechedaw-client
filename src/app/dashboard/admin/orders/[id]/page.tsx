"use client";

import { useParams } from "next/navigation";
import AdminOrderDetail from "@/components/AdminOrderDetail";

export default function AdminOrderPage() {
  const { id } = useParams<{ id: string }>();
  return <AdminOrderDetail id={id} />;
}
