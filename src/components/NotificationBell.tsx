"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { apiGetAuth, apiSend } from "@/lib/api";
import { formatDateTime } from "@/lib/format";

type Item = { _id: string; message: string; link: string; isRead: boolean; createdAt: string };
type Data = { items: Item[]; unread: number };

export default function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<Data | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    apiGetAuth<{ data: Data }>("/api/notifications")
      .then((r) => {
        if (!cancelled) setData(r.data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [tick]);

  // Look for new notifications every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 30_000);
    return () => clearInterval(timer);
  }, []);

  async function openItem(item: Item) {
    setOpen(false);
    if (!item.isRead) {
      await apiSend("PATCH", `/api/notifications/${item._id}/read`).catch(() => {});
      setTick((t) => t + 1);
    }
    if (item.link) router.push(item.link);
  }

  async function readAll() {
    await apiSend("PATCH", "/api/notifications/read-all").catch(() => {});
    setTick((t) => t + 1);
  }

  const unread = data?.unread ?? 0;

  return (
    <div className="relative">
      <button
        onClick={() => {
          setOpen(!open);
          setTick((t) => t + 1);
        }}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        className="relative flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-teal/30"
      >
        <Bell size={22} />
        {unread > 0 && (
          <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange px-1 text-[11px] font-bold text-charcoal">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <button aria-label="Close notifications" className="fixed inset-0 cursor-default" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-10 mt-2 w-80 max-w-[90vw] rounded-xl border border-teal bg-cream p-2 text-charcoal shadow-lg">
            <div className="flex items-center justify-between px-3 py-2">
              <p className="font-bold text-navy">Notifications</p>
              {unread > 0 && <button onClick={readAll} className="text-xs font-semibold text-navy underline">Mark all read</button>}
            </div>
            <hr className="border-teal/40" />
            {!data && <p className="p-4 text-sm">Loading...</p>}
            {data && data.items.length === 0 && <p className="p-4 text-sm">Nothing yet. Updates about your orders and account show up here.</p>}
            <ul className="max-h-80 overflow-y-auto">
              {data?.items.map((n) => (
                <li key={n._id}>
                  <button onClick={() => openItem(n)} className={`block w-full rounded-lg px-3 py-2 text-left transition hover:bg-teal/30 ${n.isRead ? "" : "bg-teal/20"}`}>
                    <p className={`text-sm ${n.isRead ? "" : "font-semibold text-navy"}`}>{n.message}</p>
                    <p className="text-xs">{formatDateTime(n.createdAt)}</p>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
