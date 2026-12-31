"use client";

import { useState } from "react";
import { Check, ExternalLink, X } from "lucide-react";
import { toast } from "sonner";
import { apiSend } from "@/lib/api";
import { useAdminList } from "@/lib/useAdminList";
import { formatDate } from "@/lib/format";
import type { SellerApplication, UserRow } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import Pagination from "@/components/Pagination";
import ListStates from "@/components/ListStates";
import FilterChips from "@/components/FilterChips";
import UserDetailModal from "@/components/UserDetailModal";

const small = "inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-semibold transition disabled:opacity-50";
const solid = `${small} border-navy bg-navy text-cream hover:bg-plum`;
const danger = `${small} border-pink text-pink hover:bg-pink hover:text-cream`;
const plain = `${small} border-navy text-navy hover:bg-navy hover:text-cream`;

export default function AdminSellersPage() {
  const [tab, setTab] = useState<"applications" | "accounts">("applications");

  return (
    <div>
      <h1 className="text-3xl font-bold text-navy">Manage Sellers</h1>
      <p className="mb-6 text-charcoal">Approve new sellers and keep the marketplace trustworthy.</p>

      <div className="mb-6 inline-flex rounded-full border border-navy p-1">
        {[
          { v: "applications", l: "Applications" },
          { v: "accounts", l: "Seller accounts" },
        ].map((t) => (
          <button
            key={t.v}
            onClick={() => setTab(t.v as "applications" | "accounts")}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${tab === t.v ? "bg-navy text-cream" : "text-navy hover:bg-navy/10"}`}
          >
            {t.l}
          </button>
        ))}
      </div>

      {tab === "applications" ? <ApplicationsTab /> : <AccountsTab />}
    </div>
  );
}

function ApplicationsTab() {
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [reject, setReject] = useState<SellerApplication | null>(null);
  const [busy, setBusy] = useState(false);
  const { loading, rows, pagination, error } = useAdminList<SellerApplication>(
    "/api/admin/applications",
    `status=${status}&page=${page}&limit=10`,
    reload
  );

  async function review(app: SellerApplication, next: "approved" | "rejected", reason?: string) {
    setBusy(true);
    try {
      await apiSend("PATCH", `/api/admin/applications/${app._id}/review`, { status: next, reason: reason || undefined });
      toast.success(next === "approved" ? "Seller approved" : "Application rejected");
      setReject(null);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <FilterChips
        value={status}
        onChange={(v) => { setStatus(v); setPage(1); }}
        options={[
          { value: "pending", label: "Pending" },
          { value: "approved", label: "Approved" },
          { value: "rejected", label: "Rejected" },
          { value: "", label: "All" },
        ]}
      />
      <ListStates loading={loading} error={error} empty={!!rows && rows.length === 0} title="No applications" text="New seller applications appear here." />

      {rows && rows.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-teal">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-navy text-cream">
                <tr>
                  <th className="px-4 py-3">Applicant</th>
                  <th className="px-4 py-3">Business</th>
                  <th className="px-4 py-3">Document</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Applied</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/40">
                {rows.map((a) => (
                  <tr key={a._id} className="align-top">
                    <td className="px-4 py-3 text-charcoal">
                      <p className="font-semibold text-navy">{a.user?.name}</p>
                      <p className="text-xs">{a.user?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-charcoal">
                      <p className="font-semibold">{a.businessName}</p>
                      <p className="line-clamp-2 max-w-[260px] text-xs">{a.businessDescription}</p>
                    </td>
                    <td className="px-4 py-3">
                      <a href={a.nidOrDocument} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-navy underline">
                        View <ExternalLink size={14} />
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.status} />
                      {a.rejectionReason && <p className="mt-1 max-w-[160px] text-xs text-charcoal">{a.rejectionReason}</p>}
                    </td>
                    <td className="px-4 py-3 text-charcoal">{formatDate(a.createdAt)}</td>
                    <td className="px-4 py-3">
                      {a.status === "pending" && (
                        <div className="flex flex-wrap gap-2">
                          <button disabled={busy} onClick={() => review(a, "approved")} className={solid}><Check size={14} /> Approve</button>
                          <button disabled={busy} onClick={() => setReject(a)} className={danger}><X size={14} /> Reject</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination && <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />}
        </>
      )}

      <ConfirmDialog
        open={!!reject}
        danger
        withReason
        loading={busy}
        title="Reject this application?"
        message={`Tell ${reject?.user?.name ?? "the applicant"} why. They can apply again.`}
        confirmLabel="Reject"
        onCancel={() => setReject(null)}
        onConfirm={(reason) => review(reject!, "rejected", reason)}
      />
    </>
  );
}

type Dialog = { kind: "suspend" | "ban" | "unban"; user: UserRow } | null;

function AccountsTab() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [detail, setDetail] = useState("");
  const [busy, setBusy] = useState(false);
  const { loading, rows, pagination, error } = useAdminList<UserRow>(
    "/api/admin/users",
    `role=seller&sellerStatus=${status}&page=${page}&limit=10`,
    reload
  );

  async function run(success: string, call: () => Promise<unknown>) {
    setBusy(true);
    try {
      await call();
      toast.success(success);
      setDialog(null);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const setSellerStatus = (u: UserRow, next: "approved" | "rejected", reason?: string) =>
    run(next === "approved" ? "Seller approved" : "Seller suspended", () =>
      apiSend("PATCH", `/api/admin/users/${u._id}/seller-status`, { status: next, reason: reason || undefined })
    );
  const setBan = (u: UserRow, isBanned: boolean) =>
    run(isBanned ? "User banned" : "User unbanned", () => apiSend("PATCH", `/api/admin/users/${u._id}/ban`, { isBanned }));

  return (
    <>
      <FilterChips
        value={status}
        onChange={(v) => { setStatus(v); setPage(1); }}
        options={[
          { value: "", label: "All" },
          { value: "pending", label: "Pending" },
          { value: "approved", label: "Approved" },
          { value: "rejected", label: "Rejected" },
        ]}
      />
      <ListStates loading={loading} error={error} empty={!!rows && rows.length === 0} title="No sellers" text="No seller accounts match this filter." />

      {rows && rows.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-teal">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-navy text-cream">
                <tr>
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Business</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/40">
                {rows.map((u) => (
                  <tr key={u._id} className="align-top">
                    <td className="px-4 py-3 text-charcoal">
                      <p className="font-semibold text-navy">{u.name}</p>
                      <p className="text-xs">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-charcoal">{u.businessName || "Not provided"}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {u.sellerStatus && <StatusBadge status={u.sellerStatus} />}
                        {u.isBanned && <StatusBadge status="failed" />}
                      </div>
                      {u.isBanned && <p className="mt-1 text-xs text-pink">Banned</p>}
                    </td>
                    <td className="px-4 py-3 text-charcoal">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => setDetail(u._id)} className={plain}>Details</button>
                        {u.sellerStatus !== "approved" && (
                          <button disabled={busy} onClick={() => setSellerStatus(u, "approved")} className={solid}><Check size={14} /> Approve</button>
                        )}
                        {u.sellerStatus !== "rejected" && (
                          <button disabled={busy} onClick={() => setDialog({ kind: "suspend", user: u })} className={danger}>
                            {u.sellerStatus === "approved" ? "Suspend" : "Reject"}
                          </button>
                        )}
                        {u.isBanned ? (
                          <button disabled={busy} onClick={() => setDialog({ kind: "unban", user: u })} className={plain}>Unban</button>
                        ) : (
                          <button disabled={busy} onClick={() => setDialog({ kind: "ban", user: u })} className={danger}>Ban</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination && <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />}
        </>
      )}

      <ConfirmDialog
        open={dialog?.kind === "suspend"}
        danger
        withReason
        loading={busy}
        title="Suspend this seller?"
        message={`${dialog?.user.name}'s approved listings will be taken off the marketplace.`}
        confirmLabel="Suspend"
        onCancel={() => setDialog(null)}
        onConfirm={(reason) => setSellerStatus(dialog!.user, "rejected", reason)}
      />
      <ConfirmDialog
        open={dialog?.kind === "ban"}
        danger
        loading={busy}
        title="Ban this account?"
        message={`${dialog?.user.name} will be blocked from using the platform and their listings will be removed.`}
        confirmLabel="Ban"
        onCancel={() => setDialog(null)}
        onConfirm={() => setBan(dialog!.user, true)}
      />
      <ConfirmDialog
        open={dialog?.kind === "unban"}
        loading={busy}
        title="Unban this account?"
        message={`${dialog?.user.name} will be able to log in again.`}
        confirmLabel="Unban"
        onCancel={() => setDialog(null)}
        onConfirm={() => setBan(dialog!.user, false)}
      />
      {detail && <UserDetailModal userId={detail} onClose={() => setDetail("")} />}
    </>
  );
}
