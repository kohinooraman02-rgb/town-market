"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Package, RefreshCw } from "lucide-react";
import { createClient } from "@supabase/supabase-js";

type SavedOrder = {
  code: string;
  token?: string;
  status?: string;
  total?: number;
  created_at?: string;
};

const money = (value: number) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0,
}).format(value);

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<SavedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState("");

  async function loadOrders() {
    setRefreshing(true);
    setNotice("");
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      let accountOrders: SavedOrder[] = [];
      if (supabaseUrl && supabaseKey) {
        const client = createClient(supabaseUrl, supabaseKey);
        const { data: sessionData } = await client.auth.getSession();
        const accessToken = sessionData.session?.access_token;
        if (accessToken) {
          const response = await fetch("/api/orders?mine=1", {
            headers: { Authorization: "Bearer " + accessToken },
            cache: "no-store",
          });
          if (response.ok) {
            const data = await response.json();
            accountOrders = (data.orders || []).map((order: { order_code: string; status: string; total_amount: number; created_at: string }) => ({
              code: order.order_code, status: order.status, total: Number(order.total_amount), created_at: order.created_at,
            }));
          }
        }
      }
      const saved: SavedOrder[] = [];
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (!key || !key.startsWith("townmarket-order-")) continue;
        const code = key.slice("townmarket-order-".length);
        const token = localStorage.getItem(key) || "";
        if (/^TM-[A-F0-9]{10}$/.test(code) && token.length === 64) {
          saved.push({ code, token });
        }
      }
      const localResults = await Promise.all(saved.map(async (item) => {
        try {
          const response = await fetch("/api/orders?code=" + encodeURIComponent(item.code), {
            headers: { Authorization: "Bearer " + item.token },
            cache: "no-store",
          });
          if (!response.ok) return item;
          const data = await response.json();
          return {
            ...item,
            status: data.order?.status || "pending",
            total: Number(data.order?.total_amount || 0),
            created_at: data.order?.created_at,
          };
        } catch {
          return item;
        }
      }));
      const merged = [...accountOrders, ...localResults];
      const unique = Array.from(new Map(merged.map((order) => [order.code, order])).values());
      unique.sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
      setOrders(unique);
      if (unique.length === 0) setNotice("Abhi is account par koi order nahi mila. Guest orders sirf usi device par milenge jahan order place kiya tha.");
    } catch {
      setNotice("Orders load nahi ho paaye. Dobara try karein.");
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }

  useEffect(() => { void loadOrders(); }, []);

  return (
    <main className="min-h-screen bg-[#f4f8f3] px-4 py-7 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link href="/account" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800">
          <ArrowLeft size={16} /> My Account
        </Link>
        <div className="mt-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-black tracking-[.2em] text-emerald-700">TOWN BASKET</p>
            <h1 className="mt-1 text-3xl font-black">My Orders</h1>
            <p className="mt-1 text-sm text-slate-500">Account se linked orders aur is device ke saved guest orders.</p>
          </div>
          <button onClick={() => void loadOrders()} disabled={refreshing} aria-label="Refresh orders"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-bold text-emerald-800 disabled:opacity-60">
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="mt-6 rounded-2xl bg-white p-8 text-center text-slate-600">Aapke orders load ho rahe hain…</div>
        ) : orders.length ? (
          <section className="mt-6 space-y-3">
            {orders.map((order) => (
              <article key={order.code} className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Package size={22} /></span>
                    <div>
                      <p className="font-black">{order.code}</p>
                      <p className="mt-1 text-xs text-slate-500">{order.created_at ? new Date(order.created_at).toLocaleString("en-IN") : "Order details saved on this device"}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold capitalize text-emerald-800">{(order.status || "tracking available").replaceAll("_", " ")}</span>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <strong>{typeof order.total === "number" && order.total > 0 ? money(order.total) : "Amount on tracking page"}</strong>
                  <Link href={"/orders/" + order.code} className="rounded-xl bg-[#087456] px-4 py-2 text-sm font-bold text-white">Track order</Link>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-8 text-center">
            <Package size={38} className="mx-auto text-emerald-700" />
            <h2 className="mt-3 text-lg font-black">Abhi koi order nahi hai</h2>
            <p className="mt-2 text-sm text-slate-500">{notice || "Products browse karke apna pehla order karein."}</p>
            <Link href="/products" className="mt-5 inline-flex rounded-xl bg-[#087456] px-5 py-3 font-bold text-white">Shop Now</Link>
          </div>
        )}
        <p className="mt-5 text-center text-xs leading-5 text-slate-500">
          Note: Login ke baad naye orders account se link honge. Purane guest orders sirf usi browser/device par dikh sakte hain jahan unka tracking token save hai.
        </p>
      </div>
    </main>
  );
}
