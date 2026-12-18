"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { ArrowLeft, LogOut, Package, Heart, UserRound } from "lucide-react";

let browserClient: SupabaseClient | null = null;
function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!browserClient) browserClient = createClient(url, key);
  return browserClient;
}

export default function CustomerAccountPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const client = getSupabase();
    if (!client) { setLoading(false); return; }
    client.auth.getUser().then(({ data, error }) => {
      if (error || !data.user) { router.replace("/account/login"); return; }
      setPhone(data.user.phone || "");
      setName(String(data.user.user_metadata?.full_name || ""));
      setLoading(false);
    });
    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/account/login");
    });
    return () => listener.subscription.unsubscribe();
  }, [router]);

  async function logout() {
    const client = getSupabase();
    if (!client) return;
    setBusy(true);
    await client.auth.signOut();
    router.replace("/");
    router.refresh();
  }

  if (loading) return <main className="grid min-h-screen place-items-center bg-[#f4f8f3] text-emerald-900">Account load ho raha hai…</main>;
  return <main className="min-h-screen bg-[#f4f8f3] px-4 py-7 text-slate-900 sm:px-6">
    <div className="mx-auto max-w-2xl">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800"><ArrowLeft size={16}/> Town Basket</Link>
      <header className="mt-6 rounded-3xl bg-gradient-to-br from-[#0b5638] to-[#16814e] p-6 text-white shadow-lg">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15 text-orange-200"><UserRound size={28}/></div>
        <p className="mt-5 text-xs font-black tracking-[.2em] text-orange-200">MY ACCOUNT</p>
        <h1 className="mt-2 text-3xl font-black">{name || "Welcome!"}</h1>
        <p className="mt-2 text-sm text-emerald-50">{phone}</p>
        <span className="mt-4 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-bold">Customer account</span>
      </header>
      <section className="mt-5 grid gap-3 sm:grid-cols-2">
        <Link href="/orders" className="flex items-center gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm"><Package className="text-emerald-700"/><span><strong className="block">My Orders</strong><small className="text-slate-500">Apne orders aur tracking</small></span></Link>
        <Link href="/wishlist" className="flex items-center gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm"><Heart className="text-rose-500"/><span><strong className="block">My Wishlist</strong><small className="text-slate-500">Saved products</small></span></Link>
      </section>
      <button onClick={()=>void logout()} disabled={busy} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-3 font-bold text-rose-700 disabled:opacity-60"><LogOut size={17}/>{busy?"Logging out…":"Logout"}</button>
      <p className="mt-4 text-center text-xs leading-5 text-slate-500">Aapka account mobile number aur password se protected hai. Apna password kisi ke saath share na karein.</p>
    </div>
  </main>;
}
