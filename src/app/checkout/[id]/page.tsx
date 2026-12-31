"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { apiGet, apiSend, ApiRequestError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { formatPrice } from "@/lib/format";
import type { Listing } from "@/lib/types";
import RoleGuard from "@/components/RoleGuard";
import ConditionBadge from "@/components/ConditionBadge";

type Shipping = { fullName: string; phone: string; address: string; city: string; postalCode: string };
type Errors = Partial<Record<keyof Shipping, string>>;
type State = { key: string; listing?: Listing; error?: string };

// Same rules as the server. The server checks again.
function validate(v: Shipping): Errors {
  const e: Errors = {};
  if (v.fullName.trim().length < 2) e.fullName = "Enter your full name";
  if (!/^\+?[\d\s-]{7,16}$/.test(v.phone.trim())) e.phone = "Enter a valid phone number";
  if (v.address.trim().length < 5) e.address = "Enter your full address";
  if (v.city.trim().length < 2) e.city = "Enter your city";
  if (v.postalCode.trim().length > 10) e.postalCode = "Postal code is too long";
  return e;
}

export default function CheckoutPage() {
  return (
    <RoleGuard allow={["user", "seller"]}>
      <CheckoutForm />
    </RoleGuard>
  );
}

function CheckoutForm() {
  const { id } = useParams<{ id: string }>();
  const { data: session } = authClient.useSession();
  const [state, setState] = useState<State | null>(null);
  const [values, setValues] = useState<Shipping>({
    fullName: session?.user.name ?? "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiGet<{ data: Listing }>(`/api/listings/${id}`)
      .then((r) => {
        if (!cancelled) setState({ key: id, listing: r.data });
      })
      .catch((e) => {
        if (!cancelled) setState({ key: id, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  function set(field: keyof Shipping, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return toast.error("Please fix the highlighted fields");

    setSubmitting(true);
    try {
      // 1. Create (or reuse) the order. The price is set by the server.
      const order = await apiSend<{ data: { _id: string } }>("POST", "/api/orders", {
        listingId: id,
        shippingAddress: {
          fullName: values.fullName.trim(),
          phone: values.phone.trim(),
          address: values.address.trim(),
          city: values.city.trim(),
          postalCode: values.postalCode.trim(),
        },
      });

      // 2. Ask the server for the Stripe payment page
      const pay = await apiSend<{ data: { url: string | null } }>("POST", "/api/payments/checkout", {
        orderId: order.data._id,
      });
      if (!pay.data.url) throw new Error("Could not open the payment page");

      window.location.href = pay.data.url; // leave to Stripe (button stays locked)
    } catch (err) {
      if (err instanceof ApiRequestError && err.errors.length > 0) {
        const mapped: Errors = {};
        err.errors.forEach((x) => {
          const field = x.field.split(".").pop() as keyof Shipping;
          if (!mapped[field]) mapped[field] = x.message;
        });
        setErrors(mapped);
      }
      toast.error((err as Error).message);
      setSubmitting(false);
    }
  }

  if (!state || state.key !== id) {
    return (
      <main className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-[1fr_360px]">
        <div className="h-96 animate-pulse rounded-2xl bg-teal/30" />
        <div className="h-64 animate-pulse rounded-2xl bg-teal/30" />
      </main>
    );
  }

  if (state.error || !state.listing) {
    return (
      <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-3xl font-bold text-navy">This listing is not available</h1>
        <p className="text-charcoal">{state.error ?? "It may have been sold or removed."}</p>
        <Link href="/listings" className="btn-primary">Browse listings</Link>
      </main>
    );
  }

  const listing = state.listing;

  if (listing.sellerId === session?.user.id) {
    return (
      <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-3xl font-bold text-navy">This is your own listing</h1>
        <p className="text-charcoal">You cannot buy something you are selling.</p>
        <Link href="/listings" className="btn-primary">Browse listings</Link>
      </main>
    );
  }

  const box = (error?: string) =>
    `w-full rounded-lg border bg-cream px-4 py-2 text-charcoal outline-none focus:border-navy ${error ? "border-pink" : "border-teal"}`;
  const label = "mb-1 block text-sm font-semibold text-navy";
  const errorText = "mt-1 text-sm font-medium text-pink";

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold text-navy">Checkout</h1>
      <p className="mb-8 mt-1 text-charcoal">Confirm where the item should be delivered, then pay securely.</p>

      <div className="grid gap-8 md:grid-cols-[1fr_360px]">
        <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-teal bg-cream p-5 md:p-8">
          <h2 className="text-xl font-bold text-navy">Shipping details</h2>

          <div>
            <label className={label}>Full name</label>
            <input className={box(errors.fullName)} value={values.fullName} onChange={(e) => set("fullName", e.target.value)} />
            {errors.fullName && <p className={errorText}>{errors.fullName}</p>}
          </div>

          <div>
            <label className={label}>Phone number</label>
            <input className={box(errors.phone)} value={values.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+880 1XXX-XXXXXX" />
            {errors.phone && <p className={errorText}>{errors.phone}</p>}
          </div>

          <div>
            <label className={label}>Address</label>
            <textarea className={box(errors.address)} rows={3} value={values.address} onChange={(e) => set("address", e.target.value)} placeholder="House, road, area" />
            {errors.address && <p className={errorText}>{errors.address}</p>}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={label}>City</label>
              <input className={box(errors.city)} value={values.city} onChange={(e) => set("city", e.target.value)} />
              {errors.city && <p className={errorText}>{errors.city}</p>}
            </div>
            <div>
              <label className={label}>Postal code (optional)</label>
              <input className={box(errors.postalCode)} value={values.postalCode} onChange={(e) => set("postalCode", e.target.value)} />
              {errors.postalCode && <p className={errorText}>{errors.postalCode}</p>}
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <Lock size={16} /> {submitting ? "Opening secure payment..." : `Pay ${formatPrice(listing.price)}`}
          </button>
          <p className="text-center text-xs text-charcoal">
            You will be redirected to Stripe&apos;s secure payment page. We never see your card details.
          </p>
        </form>

        <aside className="h-fit space-y-4 rounded-2xl border border-teal bg-cream p-5">
          <h2 className="text-xl font-bold text-navy">Order summary</h2>
          <div className="aspect-[4/3] overflow-hidden rounded-xl bg-teal/20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={listing.images[0]} alt={listing.title} className="h-full w-full object-cover" />
          </div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-semibold text-navy">{listing.title}</h3>
            <ConditionBadge condition={listing.condition} />
          </div>
          <p className="text-sm text-charcoal">Sold by {listing.seller?.businessName || listing.seller?.name}</p>
          <hr className="border-teal/50" />
          <div className="flex justify-between text-lg font-extrabold text-navy">
            <span>Total</span>
            <span>{formatPrice(listing.price)}</span>
          </div>
          <p className="text-xs text-charcoal">The final price is confirmed by our server when you pay.</p>
        </aside>
      </div>
    </main>
  );
}
