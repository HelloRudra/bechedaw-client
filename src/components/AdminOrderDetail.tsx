"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { apiGetAuth, apiSend } from "@/lib/api";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { Order } from "@/lib/types";
import StatusBadge from "./StatusBadge";
import ConfirmDialog from "./ConfirmDialog";

export default function AdminOrderDetail({ id }: { id: string }) {
  const [reload, setReload] = useState(0);
  const [state, setState] = useState<{ key: string; order?: Order; error?: string } | null>(null);
  const [refunding, setRefunding] = useState(false);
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

  async function refund(reason?: string) {
    setBusy(true);
    try {
      await apiSend("POST", `/api/admin/orders/${id}/refund`, { reason: reason || undefined });
      toast.success("Order refunded");
      setRefunding(false);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!state || state.key !== key) return <div className="h-96 max-w-5xl animate-pulse rounded-2xl bg-teal/30" />;
  if (state.error || !state.order) {
    return (
      <div className="space-y-4">
        <p className="font-semibold text-pink">{state.error ?? "Order not found"}</p>
        <Link href="/dashboard/admin/orders" className="btn-primary">Back to orders</Link>
      </div>
    );
  }

  const o = state.order;
  const card = "rounded-2xl border border-teal bg-cream p-5";
  const row = "flex justify-between gap-4 py-1 text-sm text-charcoal";

  return (
    <div className="max-w-5xl">
      <Link href="/dashboard/admin/orders" className="mb-4 inline-flex items-center gap-2 font-semibold text-navy hover:text-plum">
        <ArrowLeft size={18} /> Back to orders
      </Link>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold text-navy">Order #{o._id.slice(-8).toUpperCase()}</h1>
        <StatusBadge status={o.status} />
        <StatusBadge status={o.paymentStatus} />
        {o.paymentStatus === "paid" && (
          <button
            onClick={() => setRefunding(true)}
            className="ml-auto inline-flex items-center gap-2 rounded-lg border border-pink px-4 py-2 font-semibold text-pink transition hover:bg-pink hover:text-cream"
          >
            <Undo2 size={16} /> Refund order
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <h2 className="mb-3 text-lg font-bold text-navy">Item and people</h2>
          <div className="mb-3 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={o.listing?.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
            <div>
              <p className="font-semibold text-navy">{o.listing?.title}</p>
              <p className="text-xl font-extrabold text-navy">{formatPrice(o.amount)}</p>
            </div>
          </div>
          <div className={row}><span>Buyer</span><span className="font-semibold">{o.buyer?.name}</span></div>
          <div className={row}><span>Seller</span><span className="font-semibold">{o.seller?.businessName || o.seller?.name}</span></div>
          <div className={row}><span>Placed</span><span>{formatDateTime(o.createdAt)}</span></div>
        </section>

        <section className={card}>
          <h2 className="mb-3 text-lg font-bold text-navy">Shipping address</h2>
          <p className="font-semibold text-charcoal">{o.shippingAddress.fullName}</p>
          <p className="text-charcoal">{o.shippingAddress.address}</p>
          <p className="text-charcoal">{o.shippingAddress.city} {o.shippingAddress.postalCode}</p>
          <p className="text-charcoal">{o.shippingAddress.phone}</p>
        </section>

        <section className={card}>
          <h2 className="mb-3 text-lg font-bold text-navy">Payment</h2>
          {o.payment ? (
            <>
              <div className={row}><span>Transaction ID</span><span className="font-mono">{o.payment.transactionId}</span></div>
              <div className={row}><span>Method</span><span className="capitalize">{o.payment.method}</span></div>
              <div className={row}><span>Amount</span><span>{formatPrice(o.payment.amount)}</span></div>
              <div className={row}><span>Status</span><StatusBadge status={o.payment.status} /></div>
              {o.payment.paidAt && <div className={row}><span>Paid on</span><span>{formatDateTime(o.payment.paidAt)}</span></div>}
            </>
          ) : (
            <p className="text-sm text-charcoal">No payment started.</p>
          )}
        </section>

        <section className={card}>
          <h2 className="mb-3 text-lg font-bold text-navy">Timeline</h2>
          <ol className="space-y-3">
            {o.timeline.map((t) => (
              <li key={`${t.status}-${t.at}`} className="text-sm">
                <p className="font-semibold capitalize text-navy">{t.status}</p>
                {t.note && <p className="text-charcoal">{t.note}</p>}
                <p className="text-xs text-charcoal">{formatDateTime(t.at)}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <ConfirmDialog
        open={refunding}
        danger
        withReason
        loading={busy}
        title="Refund this order?"
        message="The money goes back to the buyer through Stripe. If the item has not been delivered, it returns to the marketplace."
        confirmLabel="Refund"
        onCancel={() => setRefunding(false)}
        onConfirm={(reason) => refund(reason)}
      />
    </div>
  );
}
