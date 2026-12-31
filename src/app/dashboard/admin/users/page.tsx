"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { apiSend } from "@/lib/api";
import { useAdminList } from "@/lib/useAdminList";
import { formatDate } from "@/lib/format";
import type { UserRow } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import Pagination from "@/components/Pagination";
import ListStates from "@/components/ListStates";
import UserDetailModal from "@/components/UserDetailModal";

const small = "inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-semibold transition disabled:opacity-50";
const solid = `${small} border-navy bg-navy text-cream hover:bg-plum`;
const danger = `${small} border-pink text-pink hover:bg-pink hover:text-cream`;
const plain = `${small} border-navy text-navy hover:bg-navy hover:text-cream`;

type Dialog = { kind: "ban" | "unban" | "promote"; user: UserRow } | null;

export default function AdminUsersPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [detail, setDetail] = useState("");
  const [busy, setBusy] = useState(false);

  const query = new URLSearchParams({ role: "user", page: String(page), limit: "10" });
  if (search) query.set("search", search);
  const { loading, rows, pagination, error } = useAdminList<UserRow>("/api/admin/users", query.toString(), reload);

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

  const ban = (u: UserRow, isBanned: boolean) =>
    run(isBanned ? "User banned" : "User unbanned", () => apiSend("PATCH", `/api/admin/users/${u._id}/ban`, { isBanned }));
  const promote = (u: UserRow) =>
    run("User promoted to seller", () => apiSend("PATCH", `/api/admin/users/${u._id}/promote`));

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-navy">Manage Users</h1>
      <p className="mb-6 text-charcoal">Buyer accounts. Sellers are managed under Manage Sellers.</p>

      <form onSubmit={submitSearch} className="relative mb-4 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal" />
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by name or email"
          className="w-full rounded-lg border border-teal bg-cream py-2 pl-9 pr-3 text-sm text-charcoal outline-none focus:border-navy"
        />
      </form>

      <ListStates loading={loading} error={error} empty={!!rows && rows.length === 0} title="No users found" text="Try a different search." />

      {rows && rows.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-teal">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-navy text-cream">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/40">
                {rows.map((u) => (
                  <tr key={u._id} className="align-middle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {u.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={u.image} alt="" className="h-10 w-10 rounded-full object-cover" />
                        ) : (
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy font-bold text-cream">{u.name[0]?.toUpperCase()}</span>
                        )}
                        <div>
                          <p className="font-semibold text-navy">{u.name}</p>
                          <p className="text-xs text-charcoal">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{u.isBanned ? <StatusBadge status="failed" /> : <StatusBadge status="approved" />}<span className="ml-2 text-xs text-charcoal">{u.isBanned ? "Banned" : "Active"}</span></td>
                    <td className="px-4 py-3 text-charcoal">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => setDetail(u._id)} className={plain}>Details</button>
                        <button disabled={busy} onClick={() => setDialog({ kind: "promote", user: u })} className={solid}>Make seller</button>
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
        open={dialog?.kind === "promote"}
        loading={busy}
        title="Make this user a seller?"
        message={`${dialog?.user.name} will be able to create listings right away.`}
        confirmLabel="Make seller"
        onCancel={() => setDialog(null)}
        onConfirm={() => promote(dialog!.user)}
      />
      <ConfirmDialog
        open={dialog?.kind === "ban"}
        danger
        loading={busy}
        title="Ban this user?"
        message={`${dialog?.user.name} will be blocked from using the platform.`}
        confirmLabel="Ban"
        onCancel={() => setDialog(null)}
        onConfirm={() => ban(dialog!.user, true)}
      />
      <ConfirmDialog
        open={dialog?.kind === "unban"}
        loading={busy}
        title="Unban this user?"
        message={`${dialog?.user.name} will be able to log in again.`}
        confirmLabel="Unban"
        onCancel={() => setDialog(null)}
        onConfirm={() => ban(dialog!.user, false)}
      />
      {detail && <UserDetailModal userId={detail} onClose={() => setDetail("")} />}
    </div>
  );
}
