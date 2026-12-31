"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CircleCheck, CircleX, Clock, RotateCcw, TriangleAlert, type LucideIcon } from "lucide-react";

type View = { icon: LucideIcon; title: string; text: string; color: string };

const views: Record<string, View> = {
  success: {
    icon: CircleCheck,
    title: "Payment successful",
    text: "Your order is confirmed and the seller has been notified. You can follow its progress in your orders.",
    color: "text-navy",
  },
  pending: {
    icon: Clock,
    title: "Payment still processing",
    text: "We have not received the confirmation yet. Open your order and press Check payment status in a moment.",
    color: "text-navy",
  },
  refunded: {
    icon: RotateCcw,
    title: "Payment refunded",
    text: "Someone else bought this item first, so your payment was refunded automatically.",
    color: "text-plum",
  },
  cancelled: {
    icon: CircleX,
    title: "Payment cancelled",
    text: "No money was taken. You can try again from your order.",
    color: "text-pink",
  },
  error: {
    icon: TriangleAlert,
    title: "We could not verify the payment",
    text: "If money left your account, open your orders and press Check payment status. It will be confirmed shortly.",
    color: "text-pink",
  },
};

export default function CheckoutResult() {
  const params = useSearchParams();
  const view = views[params.get("status") ?? "error"] ?? views.error;
  const order = params.get("order");
  const Icon = view.icon;

  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <Icon size={64} className={view.color} />
      <h1 className="text-3xl font-bold text-navy">{view.title}</h1>
      <p className="max-w-md text-charcoal">{view.text}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {order && <Link href={`/orders/${order}`} className="btn-primary">View order</Link>}
        <Link href="/listings" className="btn-outline">Keep browsing</Link>
      </div>
    </main>
  );
}
