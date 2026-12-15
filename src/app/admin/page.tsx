"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

const ADMIN_EMAIL = "bencherspride@gmail.com";

let supabase: SupabaseClient | null = null;
function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!supabase) supabase = createClient(url, key);
  return supabase;
}

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const client = getSupabase();
    if (!client) {
      setMessage("Supabase configuration missing hai. .env.local check karein.");
      setChecking(false);
      return;
    }
    client.auth.getSession().then(({ data }) => {
      const userEmail = data.session?.user.email?.toLowerCase();
      if (userEmail === ADMIN_EMAIL) setSignedIn(true);
      else if (data.session) void client.auth.signOut();
      setChecking(false);
    });
    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      const userEmail = session?.user.email?.toLowerCase();
      setSignedIn(userEmail === ADMIN_EMAIL);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const client = getSupabase();
    if (!client) {
      setMessage("Supabase URL ya key missing hai. .env.local check karein.");
      return;
    }
    if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setMessage("Ye email Admin account nahi hai.");
      return;
    }
    setBusy(true);
    const { error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (error) setMessage("Login nahi hua. Email/password check karein.");
    else {
      setPassword("");
      setMessage("Admin login successful.");
    }
  }

  async function handleLogout() {
    const client = getSupabase();
    if (client) await client.auth.signOut();
    setSignedIn(false);
    setMessage("Aap logout ho gaye hain.");
  }

  if (checking) {
    return <main className="grid min-h-screen place-items-center bg-slate-950 text-white">Admin session check ho raha hai…</main>;
  }

  if (!signedIn) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.05] p-7 shadow-2xl sm:p-9">
          <Link href="/" className="text-sm text-emerald-300">← Back to TownMarket</Link>
          <div className="mt-8 text-xs font-semibold tracking-[0.2em] text-emerald-300">TOWNMARKET OWNER ACCESS</div>
          <h1 className="mt-3 text-3xl font-bold">Admin Login</h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">Sirf authorized owner account se sign in karein.</p>
          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <label className="block text-sm text-slate-300">Admin Email
              <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none focus:border-emerald-400" placeholder={ADMIN_EMAIL} />
            </label>
            <label className="block text-sm text-slate-300">Password
              <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none focus:border-emerald-400" placeholder="Apna Supabase password" />
            </label>
            <button disabled={busy} className="w-full rounded-xl bg-emerald-400 px-4 py-3 font-bold text-slate-950 disabled:opacity-60">{busy ? "Signing in…" : "Secure Admin Login"}</button>
          </form>
          {message && <p role="status" className="mt-4 rounded-xl bg-white/5 p-3 text-sm text-amber-200">{message}</p>}
          <p className="mt-6 text-xs leading-5 text-slate-500">Login ke baad bhi private database actions ko server-side verify karna hoga. Ye abhi initial login gate hai.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="text-sm text-emerald-300 hover:text-emerald-200">← Back to TownMarket</Link>
          <button onClick={handleLogout} className="rounded-lg border border-white/15 px-3 py-2 text-sm text-slate-200">Logout</button>
        </div>
        <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl sm:p-10">
          <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-xs font-semibold tracking-wide text-amber-200">SETUP IN PROGRESS</span>
          <h1 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">Admin Control Center</h1>
          <p className="mt-3 text-sm text-emerald-200">Signed in as {ADMIN_EMAIL}</p>
          <p className="mt-3 max-w-2xl leading-7 text-slate-300">Owner login ka initial gate active hai. Vendor applications, shop approvals aur product reviews ko connect karna agla kaam hai.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              ["Vendor Applications", "New shop registration requests review karein."],
              ["Shop Approvals", "Vendor shops approve, pause ya reject karein."],
              ["Product Reviews", "Products ko live hone se pehle review karein."],
              ["Activity & Alerts", "New applications aur admin actions track karein."],
            ].map(([title, description]) => (
              <section key={title} className="rounded-2xl border border-white/10 bg-slate-900/80 p-5">
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-slate-300">Coming next</span>
                <h2 className="mt-3 font-semibold">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
              </section>
            ))}
          </div>
          <div className="mt-8 rounded-2xl border border-emerald-300/20 bg-emerald-300/5 p-5">
            <h2 className="font-semibold text-emerald-200">Security status</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">Private database APIs par server-side authorization aur Supabase Row Level Security agle step mein configure honge. Abhi private vendor data yahan display nahi hota.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
