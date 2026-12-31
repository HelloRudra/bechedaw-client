"use client";

import { useState } from "react";

type Props = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  withReason?: boolean; // shows a text box, used when rejecting
  onConfirm: (reason?: string) => void | Promise<void>;
  onCancel: () => void;
};

export default function ConfirmDialog(props: Props) {
  if (!props.open) return null;
  return <DialogBody {...props} />; // mounted only when open, so the text box resets each time
}

function DialogBody({ title, message, confirmLabel = "Confirm", danger, loading, withReason, onConfirm, onCancel }: Props) {
  const [reason, setReason] = useState("");

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <button aria-label="Close dialog" className="absolute inset-0 cursor-default bg-charcoal/60" onClick={onCancel} />
      <div className="relative w-full max-w-md rounded-2xl border border-teal bg-cream p-6 shadow-xl">
        <h2 className="text-xl font-bold text-navy">{title}</h2>
        <p className="mt-2 text-charcoal">{message}</p>

        {withReason && (
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={300}
            rows={3}
            placeholder="Reason (optional)"
            className="mt-4 w-full rounded-lg border border-teal bg-cream px-3 py-2 text-sm text-charcoal outline-none focus:border-navy"
          />
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button className="btn-outline" onClick={onCancel} disabled={loading}>Cancel</button>
          <button
            onClick={() => onConfirm(withReason ? reason.trim() : undefined)}
            disabled={loading}
            className={
              danger
                ? "inline-flex items-center justify-center rounded-lg bg-pink px-5 py-2 font-semibold text-cream transition hover:bg-plum disabled:opacity-60"
                : "btn-primary"
            }
          >
            {loading ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}