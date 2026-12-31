"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiGetAuth, apiSend, ApiRequestError } from "@/lib/api";
import type { Category } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import ImageUploader from "@/components/ImageUploader";
import ListStates from "@/components/ListStates";

type Form = { name: string; description: string; image: string; isActive: boolean };

export default function AdminCategoriesPage() {
  const [reload, setReload] = useState(0);
  const [state, setState] = useState<{ key: number; rows?: Category[]; error?: string } | null>(null);
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiGetAuth<{ data: Category[] }>("/api/categories/admin/all")
      .then((r) => {
        if (!cancelled) setState({ key: reload, rows: r.data });
      })
      .catch((e) => {
        if (!cancelled) setState({ key: reload, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  const loading = state?.key !== reload;

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await apiSend("DELETE", `/api/categories/${deleting._id}`);
      toast.success("Category deleted");
      setDeleting(null);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error((e as Error).message); // for example: listings still use this category
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-navy">Categories</h1>
          <p className="text-charcoal">Groups that buyers browse by.</p>
        </div>
        <button onClick={() => setEditing("new")} className="btn-primary"><Plus size={18} /> Add category</button>
      </div>

      <ListStates loading={loading} error={state?.error} empty={!!state?.rows && state.rows.length === 0} title="No categories yet" text="Add the first one." />

      {!loading && state?.rows && state.rows.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-teal">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-navy text-cream">
              <tr>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-teal/40">
              {state.rows.map((c) => (
                <tr key={c._id} className="align-middle">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {c.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                      ) : (
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy font-bold text-cream">{c.name[0]}</span>
                      )}
                      <span className="font-semibold text-navy">{c.name}</span>
                    </div>
                  </td>
                  <td className="max-w-xs px-4 py-3 text-charcoal"><p className="line-clamp-2">{c.description}</p></td>
                  <td className="px-4 py-3"><StatusBadge status={c.isActive ? "approved" : "rejected"} /> <span className="ml-1 text-xs text-charcoal">{c.isActive ? "Active" : "Hidden"}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setEditing(c)} aria-label="Edit category" className="btn-outline px-3"><Pencil size={16} /></button>
                      <button onClick={() => setDeleting(c)} aria-label="Delete category" className="inline-flex items-center rounded-lg border border-pink px-3 py-2 text-pink transition hover:bg-pink hover:text-cream"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <CategoryModal
          category={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setReload((r) => r + 1);
          }}
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        danger
        loading={busy}
        title="Delete this category?"
        message={`"${deleting?.name}" cannot be deleted while listings use it.`}
        confirmLabel="Delete"
        onCancel={() => setDeleting(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

function CategoryModal({ category, onClose, onSaved }: { category: Category | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<Form>({
    name: category?.name ?? "",
    description: category?.description ?? "",
    image: category?.image ?? "",
    isActive: category?.isActive ?? true,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.name.trim().length < 2) return setErrors({ name: "Name must be at least 2 characters" });

    setSaving(true);
    try {
      const body = { ...form, name: form.name.trim(), description: form.description.trim() };
      if (category) await apiSend("PATCH", `/api/categories/${category._id}`, body);
      else await apiSend("POST", "/api/categories", body);
      toast.success(category ? "Category updated" : "Category created");
      onSaved();
    } catch (err) {
      if (err instanceof ApiRequestError && err.errors.length > 0) {
        const mapped: Partial<Record<keyof Form, string>> = {};
        err.errors.forEach((x) => (mapped[x.field as keyof Form] ??= x.message));
        setErrors(mapped);
      }
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const box = (error?: string) =>
    `w-full rounded-lg border bg-cream px-4 py-2 text-charcoal outline-none focus:border-navy ${error ? "border-pink" : "border-teal"}`;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <button aria-label="Close" className="absolute inset-0 cursor-default bg-charcoal/60" onClick={onClose} />
      <form onSubmit={submit} className="relative max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-teal bg-cream p-6 shadow-xl">
        <h2 className="text-xl font-bold text-navy">{category ? "Edit category" : "Add category"}</h2>

        <div>
          <label className="mb-1 block text-sm font-semibold text-navy">Name</label>
          <input className={box(errors.name)} value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors({}); }} maxLength={50} />
          {errors.name && <p className="mt-1 text-sm font-medium text-pink">{errors.name}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-navy">Description</label>
          <textarea className={box(errors.description)} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={300} />
          {errors.description && <p className="mt-1 text-sm font-medium text-pink">{errors.description}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-navy">Image (optional)</label>
          <ImageUploader value={form.image ? [form.image] : []} onChange={(urls) => setForm({ ...form, image: urls[0] ?? "" })} onBusyChange={setUploading} max={1} />
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-navy">
          <input type="checkbox" className="h-4 w-4 accent-navy" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
          Active (visible to buyers)
        </label>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-outline" disabled={saving}>Cancel</button>
          <button type="submit" disabled={saving || uploading} className="btn-primary">{saving ? "Saving..." : "Save"}</button>
        </div>
      </form>
    </div>
  );
}
