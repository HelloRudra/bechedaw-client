"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Circle, CircleCheck } from "lucide-react";
import { toast } from "sonner";
import { apiGetAuth, apiSend } from "@/lib/api";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { Order } from "@/lib/types";
import StatusBadge from "./StatusBadge";
import ConfirmDialog from "./ConfirmDialog";

type State = { key: string; order?: Order; error?: string };

export default function OrderDetail({ id, listPath }: { id: string; listPath: string }) {
  const [reload, setReload] = useState(0);
  const [state, setState] = useState<State | null>(null);
  const [dialog, setDialog] = useState<"cancel" | "deliver" | null>(null);
  const [busy, setBusy] = useState(false);
  const key = `${id}|${reload}`;

  useEffect(() => {
    let cancelled = false;
    apiGetAuth<{ data: Order }>(`/api/orders/${id}`)
      .then((r) => {
        if (!cancelled) setState({ key, order: r.data });
      })
      .catch((e) => {
        if (!cancelled) setState({ key, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [id, key]);

  async function run(success: string, action: () => Promise<unknown>) {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
      setDialog(null);
    }
  }

  async function payNow() {
    setBusy(true);
    try {
      const res = await apiSend<{ data: { url: string | null } }>("POST", "/api/payments/checkout", { orderId: id });
      if (!res.data.url) throw new Error("Could not open the payment page");
      window.location.href = res.data.url;
    } catch (e) {
      toast.error((e as Error).message);
      setBusy(false);
    }
  }

  async function checkPayment() {
    setBusy(true);
    try {
      const res = await apiSend<{ data: { outcome: string } }>("POST", `/api/payments/verify/${id}`);
      const outcome = res.data.outcome;
      if (outcome === "paid" || outcome === "already_paid") toast.success("Payment confirmed");
      else if (outcome === "refunded") toast.error("This payment was refunded");
      else toast.info("No completed payment found yet");
      setReload((r) => r + 1);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!state || state.key !== key) {
    return <div className="h-96 max-w-5xl animate-pulse rounded-2xl bg-teal/30" />;
  }

  if (state.error || !state.order) {
    return (
      <div className="max-w-xl space-y-4">
        <p className="font-semibold text-pink">{state.error ?? "Order not found"}</p>
        <Link href={listPath} className="btn-primary">Back to orders</Link>
      </div>
    );
  }

  const order = state.order;
  const unpaid = order.status === "pending" && order.paymentStatus === "unpaid";
  const card = "rounded-2xl border border-teal bg-cream p-5";
  const row = "flex justify-between gap-4 py-1 text-sm";

  return (
    <div className="max-w-5xl">
      <Link href={listPath} className="mb-4 inline-flex items-center gap-2 font-semibold text-navy hover:text-plum">
        <ArrowLeft size={18} /> Back to orders
      </Link>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold text-navy">Order #{order._id.slice(-8).toUpperCase()}</h1>
        <StatusBadge status={order.status} />
        <StatusBadge status={order.paymentStatus} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className={card}>
            <h2 className="mb-3 text-lg font-bold text-navy">Item</h2>
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={order.listing?.image} alt="" className="h-20 w-20 rounded-xl object-cover" />
              <div>
                <p className="font-semibold text-navy">{order.listing?.title}</p>
                <p className="text-xl font-extrabold text-navy">{formatPrice(order.amount)}</p>
                <p className="text-sm text-charcoal">
                  Seller: {order.seller?.businessName || order.seller?.name || "Seller"}
                </p>
              </div>
            </div>
          </section>

          <section className={card}>
            <h2 className="mb-3 text-lg font-bold text-navy">Shipping address</h2>
            <p className="font-semibold text-charcoal">{order.shippingAddress.fullName}</p>
            <p className="text-charcoal">{order.shippingAddress.address}</p>
            <p className="text-charcoal">
              {order.shippingAddress.city} {order.shippingAddress.postalCode}
            </p>
            <p className="text-charcoal">{order.shippingAddress.phone}</p>
          </section>

          <section className={card}>
            <h2 className="mb-3 text-lg font-bold text-navy">Payment</h2>
            {order.payment ? (
              <div className="text-charcoal">
                <div className={row}><span>Transaction ID</span><span className="font-mono">{order.payment.transactionId}</span></div>
                <div className={row}><span>Method</span><span className="capitalize">{order.payment.method}</span></div>
                <div className={row}><span>Amount</span><span>{formatPrice(order.payment.amount)}</span></div>
                <div className={row}><span>Status</span><StatusBadge status={order.payment.status} /></div>
                {order.payment.paidAt && <div className={row}><span>Paid on</span><span>{formatDateTime(order.payment.paidAt)}</span></div>}
              </div>
            ) : (
              <p className="text-charcoal">No payment started yet.</p>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section className={card}>
            <h2 className="mb-3 text-lg font-bold text-navy">Actions</h2>
            <div className="flex flex-col gap-3">
              {unpaid && (
                <>
                  <button onClick={payNow} disabled={busy} className="btn-primary w-full">Pay now</button>
                  <button onClick={checkPayment} disabled={busy} className="btn-outline w-full">Check payment status</button>
                  <button
                    onClick={() => setDialog("cancel")}
                    disabled={busy}
                    className="inline-flex w-full items-center justify-center rounded-lg border border-pink px-5 py-2 font-semibold text-pink transition hover:bg-pink hover:text-cream disabled:opacity-60"
                  >
                    Cancel order
                  </button>
                </>
              )}
              {order.status === "confirmed" && (
                <p className="text-sm text-charcoal">Payment received. Waiting for the seller to ship your item.</p>
              )}
              {order.status === "shipped" && (
                <button onClick={() => setDialog("deliver")} disabled={busy} className="btn-primary w-full">
                  Mark as delivered
                </button>
              )}
              {order.status === "delivered" && <p className="text-sm text-charcoal">Delivered. Thank you for using Bechedaw.com!</p>}
              {order.status === "cancelled" && <p className="text-sm text-charcoal">This order was cancelled.</p>}
            </div>
          </section>

          <section className={card}>
            <h2 className="mb-3 text-lg font-bold text-navy">Timeline</h2>
            <ol className="space-y-4">
              {order.timeline.map((t, i) => {
                const last = i === order.timeline.length - 1;
                const Icon = last ? CircleCheck : Circle;
                return (
                  <li key={`${t.status}-${t.at}`} className="flex gap-3">
                    <Icon size={20} className={last ? "text-navy" : "text-teal"} />
                    <div>
                      <p className="font-semibold capitalize text-navy">{t.status}</p>
                      {t.note && <p className="text-sm text-charcoal">{t.note}</p>}
                      <p className="text-xs text-charcoal">{formatDateTime(t.at)}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={dialog === "cancel"}
        danger
        loading={busy}
        title="Cancel this order?"
        message="No money has been taken for this order."
        confirmLabel="Cancel order"
        onCancel={() => setDialog(null)}
        onConfirm={() => run("Order cancelled", () => apiSend("PATCH", `/api/orders/${id}/cancel`))}
      />
      <ConfirmDialog
        open={dialog === "deliver"}
        loading={busy}
        title="Did you receive the item?"
        message="Only confirm if the item is in your hands. This tells the seller the order is complete."
        confirmLabel="Yes, I received it"
        onCancel={() => setDialog(null)}
        onConfirm={() => run("Order marked as delivered", () => apiSend("PATCH", `/api/orders/${id}/deliver`))}
      />
    </div>
  );
}
