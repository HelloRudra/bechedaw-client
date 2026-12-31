"use client";

import { useEffect, useState } from "react";
import { CircleCheck, Clock } from "lucide-react";
import { toast } from "sonner";
import { apiGetAuth, apiSend, ApiRequestError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import ImageUploader from "@/components/ImageUploader";

type Application = {
  _id: string;
  businessName: string;
  businessDescription: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  createdAt: string;
};
type Values = { businessName: string; businessDescription: string; nidOrDocument: string };
type Errors = Partial<Record<keyof Values, string>>;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.businessName.trim().length < 2) e.businessName = "Business name must be at least 2 characters";
  if (v.businessDescription.trim().length < 20) e.businessDescription = "Describe your business in at least 20 characters";
  if (!v.nidOrDocument) e.nidOrDocument = "Upload a photo of your NID or business document";
  return e;
}

export default function BecomeSellerPage() {
  const [reload, setReload] = useState(0);
  const [state, setState] = useState<{ key: number; latest: Application | null; error?: string } | null>(null);
  const [values, setValues] = useState<Values>({ businessName: "", businessDescription: "", nidOrDocument: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiGetAuth<{ data: Application | null }>("/api/seller-applications/mine")
      .then((r) => {
        if (!cancelled) setState({ key: reload, latest: r.data });
      })
      .catch((e) => {
        if (!cancelled) setState({ key: reload, latest: null, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  function set<K extends keyof Values>(field: K, value: Values[K]) {
    setValues((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: undefined }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return toast.error("Please fix the highlighted fields");

    setSubmitting(true);
    try {
      await apiSend("POST", "/api/seller-applications", {
        businessName: values.businessName.trim(),
        businessDescription: values.businessDescription.trim(),
        nidOrDocument: values.nidOrDocument,
      });
      toast.success("Application submitted");
      setReload((r) => r + 1);
    } catch (err) {
      if (err instanceof ApiRequestError && err.errors.length > 0) {
        const mapped: Errors = {};
        err.errors.forEach((x) => {
          const k = x.field as keyof Values;
          if (!mapped[k]) mapped[k] = x.message;
        });
        setErrors(mapped);
      }
      toast.error((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!state || state.key !== reload) return <div className="h-80 max-w-2xl animate-pulse rounded-2xl bg-teal/30" />;

  const latest = state.latest;
  const card = "max-w-2xl rounded-2xl border border-teal bg-cream p-6 md:p-8";

  if (latest?.status === "pending") {
    return (
      <div className={card}>
        <Clock size={44} className="text-plum" />
        <h1 className="mt-3 text-2xl font-bold text-navy">Application under review</h1>
        <p className="mt-2 text-charcoal">
          You applied as <strong>{latest.businessName}</strong> on {formatDate(latest.createdAt)}. An admin will review it
          soon and you will get a notification.
        </p>
      </div>
    );
  }

  if (latest?.status === "approved") {
    return (
      <div className={card}>
        <CircleCheck size={44} className="text-navy" />
        <h1 className="mt-3 text-2xl font-bold text-navy">You are approved!</h1>
        <p className="mt-2 text-charcoal">Your seller account is active. Open your seller dashboard to create your first listing.</p>
        {/* A normal link reloads the page, so your new seller role is picked up */}
        <a href="/dashboard/seller" className="btn-primary mt-5">Go to seller dashboard</a>
      </div>
    );
  }

  const box = (error?: string) =>
    `w-full rounded-lg border bg-cream px-4 py-2 text-charcoal outline-none focus:border-navy ${error ? "border-pink" : "border-teal"}`;
  const label = "mb-1 block text-sm font-semibold text-navy";
  const errorText = "mt-1 text-sm font-medium text-pink";

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold text-navy">Become a Seller</h1>
      <p className="mb-6 mt-1 text-charcoal">Tell us about your business. An admin verifies every seller before they can list items.</p>

      {latest?.status === "rejected" && (
        <p className="mb-5 rounded-lg border border-pink p-3 text-sm text-charcoal">
          <strong className="text-pink">Your last application was rejected.</strong>
          {latest.rejectionReason && ` Reason: ${latest.rejectionReason}`} You can apply again below.
        </p>
      )}
      {state.error && <p className="mb-4 font-semibold text-pink">{state.error}</p>}

      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-teal bg-cream p-6 md:p-8">
        <div>
          <label className={label}>Business or shop name</label>
          <input className={box(errors.businessName)} value={values.businessName} onChange={(e) => set("businessName", e.target.value)} maxLength={80} />
          {errors.businessName && <p className={errorText}>{errors.businessName}</p>}
        </div>

        <div>
          <label className={label}>What will you sell?</label>
          <textarea className={box(errors.businessDescription)} rows={4} value={values.businessDescription} onChange={(e) => set("businessDescription", e.target.value)} maxLength={500} />
          {errors.businessDescription && <p className={errorText}>{errors.businessDescription}</p>}
        </div>

        <div>
          <label className={label}>NID or business document (photo)</label>
          <ImageUploader
            value={values.nidOrDocument ? [values.nidOrDocument] : []}
            onChange={(urls) => set("nidOrDocument", urls[0] ?? "")}
            onBusyChange={setUploading}
            max={1}
            error={errors.nidOrDocument}
          />
        </div>

        <button type="submit" disabled={submitting || uploading} className="btn-primary">
          {submitting ? "Submitting..." : uploading ? "Uploading..." : "Submit application"}
        </button>
      </form>
    </div>
  );
}
