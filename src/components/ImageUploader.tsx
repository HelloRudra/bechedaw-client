"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { compressImage } from "@/lib/image";

type Props = {
  value: string[];
  onChange: (urls: string[]) => void;
  onBusyChange?: (busy: boolean) => void;
  max?: number;
  error?: string;
};

export default function ImageUploader({ value, onChange, onBusyChange, max = 5, error }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  function setBusyState(next: boolean) {
    setBusy(next);
    onBusyChange?.(next);
  }

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;

    const room = max - value.length;
    if (files.length > room) toast.error(`You can add up to ${max} images`);
    const chosen = Array.from(files).slice(0, Math.max(room, 0));

    setBusyState(true);
    const uploaded: string[] = [];

    for (const file of chosen) {
      try {
        const prepared = await compressImage(file);
        const form = new FormData();
        form.append("image", prepared);

        const res = await fetch("/api/upload", { method: "POST", body: form });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.message ?? "Upload failed");
        uploaded.push(json.url);
      } catch (e) {
        toast.error(`${file.name}: ${(e as Error).message}`);
      }
    }

    if (uploaded.length) onChange([...value, ...uploaded]);
    setBusyState(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {value.map((url, i) => (
          <div key={url} className="relative aspect-square overflow-hidden rounded-lg border border-teal">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`Upload ${i + 1}`} className="h-full w-full object-cover" />
            {i === 0 && (
              <span className="absolute bottom-1 left-1 rounded bg-navy px-2 py-0.5 text-[10px] font-bold text-cream">Cover</span>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => onChange(value.filter((u) => u !== url))}
              aria-label="Remove image"
              className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-pink text-cream disabled:opacity-50"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        {value.length < max && (
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-sm font-medium text-navy transition hover:bg-navy hover:text-cream disabled:opacity-60 ${
              error ? "border-pink" : "border-teal"
            }`}
          >
            {busy ? <Loader2 size={24} className="animate-spin" /> : <ImagePlus size={24} />}
            {busy ? "Uploading..." : "Add photo"}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <p className="mt-2 text-xs text-charcoal">Up to {max} photos. JPG, PNG or WebP. The first photo is the cover.</p>
      {error && <p className="mt-1 text-sm font-medium text-pink">{error}</p>}
    </div>
  );
}