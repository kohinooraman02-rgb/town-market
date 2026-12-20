"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

const ADMIN_EMAIL = "bencherspride@gmail.com";
type Section = "applications" | "shops" | "products" | "orders" | "activity" | "fulfilment";
type Row = Record<string, any>;

let supabase: SupabaseClient | null = null;
function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!supabase) supabase = createClient(url, key);
  return supabase;
}

const sections: { id: Section; title: string; hint: string; table: string }[] = [
  { id: "applications", title: "Vendor Applications", hint: "New shop registration requests", table: "vendor_applications" },
  { id: "shops", title: "Shop Management", hint: "Manage approved, paused and suspended shops", table: "shops" },
  { id: "products", title: "Product Reviews", hint: "Review products before publishing", table: "products" },
  { id: "orders", title: "Customer Orders", hint: "Monitor orders and update fulfilment status", table: "townmarket_orders" },
  { id: "activity", title: "Activity & Alerts", hint: "Recent admin activity", table: "admin_activity" },
  { id: "fulfilment", title: "Smart Fulfilment", hint: "Vendor routing and response controls", table: "" },
];

function show(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
function showDate(value: unknown) {
  if (!value) return "—";
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString("en-IN");
}

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [section, setSection] = useState<Section>("applications");
  const [rows, setRows] = useState<Row[]>([]);
  const [loadingRows, setLoadingRows] = useState(false);
  const [routingEnabled, setRoutingEnabled] = useState(false);
  const [responseMinutes, setResponseMinutes] = useState(10);
  const [maxAttempts, setMaxAttempts] = useState(3);
  const [availableShops, setAvailableShops] = useState<Row[]>([]);
  const [assignmentChoice, setAssignmentChoice] = useState<Record<string, string>>({});

  const loadRows = useCallback(async (selected: Section) => {
    const client = getSupabase();
    if (!client) return;
    const table = sections.find((s) => s.id === selected)?.table;
    if (!table) return;
    setLoadingRows(true);
    setMessage("");
    const { data: sessionData } = await client.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) {
      setRows([]);
      setMessage("Admin session expire ho gaya. Dobara login karein.");
      setLoadingRows(false);
      return;
    }
    try {
      const response = await fetch(`/api/admin/data?table=${encodeURIComponent(table)}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Database se data nahi aa paya.");
      setRows((result.data ?? []) as Row[]);
      if (selected === "orders") {
        const shopResponse = await fetch("/api/admin/data?table=shops", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
        const shopResult = await shopResponse.json();
        if (shopResponse.ok) setAvailableShops((shopResult.data ?? []).filter((shop: Row) => shop.status === "approved" && shop.is_active !== false));
      }
    } catch (error) {
      setRows([]);
      setMessage("Database se data nahi aa paya: " + (error instanceof Error ? error.message : "Network error"));
    }
    setLoadingRows(false);
  }, []);

  useEffect(() => {
    const client = getSupabase();
    if (!client) {
      setMessage("Supabase URL ya public key missing hai. .env.local check karein.");
      setChecking(false);
      return;
    }
    client.auth.getSession().then(({ data, error }) => {
      const userEmail = data.session?.user.email?.toLowerCase();
      if (!error && userEmail === ADMIN_EMAIL) setSignedIn(true);
      else if (data.session) void client.auth.signOut();
      setChecking(false);
    });
    const { data: authListener } = client.auth.onAuthStateChange((_event, session) => {
      setSignedIn(session?.user.email?.toLowerCase() === ADMIN_EMAIL);
    });
    return () => authListener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (signedIn) void loadRows(section);
  }, [signedIn, section, loadRows]);

  async function manuallyAssignOrder(orderId: string) {
    const shopId = assignmentChoice[orderId];
    if (!shopId) { setMessage("Pehle vendor select karein."); return; }
    const client = getSupabase();
    const token = (await client?.auth.getSession())?.data.session?.access_token;
    if (!token) { setMessage("Admin session expire ho gaya. Dobara login karein."); return; }
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/fulfilment", { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ action: "manual_assign", order_id: orderId, shop_id: shopId }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Vendor transfer nahi hua.");
      setMessage(result.message || "Order vendor ko transfer ho gaya.");
      await loadRows("orders");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Vendor transfer failed."); }
    finally { setBusy(false); }
  }

  async function saveRoutingSettings() {
    const client = getSupabase();
    const token = (await client?.auth.getSession())?.data.session?.access_token;
    if (!token) { setMessage("Admin session expire ho gaya. Dobara login karein."); return; }
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/fulfilment", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ auto_assign_enabled: routingEnabled, vendor_response_minutes: responseMinutes, max_vendor_attempts: maxAttempts }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Settings save nahi hui.");
      setMessage("Fulfilment settings save ho gayi.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Settings save failed."); }
    finally { setBusy(false); }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setMessage("Ye email Admin account nahi hai.");
      return;
    }
    const client = getSupabase();
    if (!client) {
      setMessage("Supabase URL ya key missing hai. .env.local check karein.");
      return;
    }
    setBusy(true);
    const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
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
    setRows([]);
    setMessage("Aap logout ho gaye hain.");
  }

  async function changeStatus(table: string, rowId: unknown, status: string) {
    const client = getSupabase();
    if (!client || rowId === null || rowId === undefined) return;
    setBusy(true);
    setMessage("");
    if (table === "vendor_applications" && status === "approved") {
      const { data: sessionData } = await client.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        setBusy(false);
        setMessage("Admin session expire ho gaya. Dobara login karein.");
        return;
      }
      const response = await fetch("/api/admin/vendor-approve", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ applicationId: String(rowId) }),
      });
      const result = await response.json();
      setBusy(false);
      if (!response.ok) setMessage("Approval nahi hua: " + (result.error || "Unknown error"));
      else {
        await loadRows(section);
        setMessage(result.alreadyApproved ? result.message : `Application approved. One-time code: ${result.approvalCode} (7 din tak valid). Is code ko vendor ko securely share karein.`);
      }
      return;
    }
    try {
      const response = await fetch("/api/admin/data", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${(await client.auth.getSession()).data.session?.access_token || ""}` },
        body: JSON.stringify({ table, id: String(rowId), status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Status update nahi hua.");
      setMessage("Status update ho gaya.");
      await loadRows(section);
    } catch (error) {
      setMessage("Status update nahi hua: " + (error instanceof Error ? error.message : "Network error"));
    } finally {
      setBusy(false);
    }
  }

  async function reviewProductChanges(productId: unknown, decision: "approve" | "reject") {
    const client = getSupabase();
    if (!client || productId == null) return;
    setBusy(true); setMessage("");
    try {
      const token = (await client.auth.getSession()).data.session?.access_token || "";
      const response = await fetch("/api/admin/product-changes", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ productId: String(productId), decision }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Review update nahi hua.");
      setMessage(decision === "approve" ? "Product changes approve ho gaye aur live hain." : "Pending changes reject ho gaye. Purani approved details live rahengi.");
      await loadRows(section);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Review failed"); } finally { setBusy(false); }
  }

  async function regenerateVendorCode(applicationId: unknown) {
    const client = getSupabase();
    if (!client || applicationId === null || applicationId === undefined) return;
    setBusy(true);
    setMessage("");
    const { data: sessionData } = await client.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) {
      setBusy(false);
      setMessage("Admin session expire ho gaya. Dobara login karein.");
      return;
    }
    try {
      const response = await fetch("/api/admin/vendor-regenerate-code", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ applicationId: String(applicationId) }),
      });
      const result = await response.json();
      setBusy(false);
      if (!response.ok) {
        setMessage("Naya code issue nahi hua: " + (result.error || "Unknown error"));
        return;
      }
      await loadRows(section);
      setMessage(`NAYA ONE-TIME ACTIVATION CODE: ${result.approvalCode} — 7 din tak valid. Is code ko vendor ko securely share karein. Purana unused code ab kaam nahi karega.`);
    } catch {
      setBusy(false);
      setMessage("Network error. Dobara try karein.");
    }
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
          <p className="mt-6 text-xs leading-5 text-slate-500">Database access ko Supabase Row Level Security bhi protect karti hai.</p>
        </div>
      </main>
    );
  }

  const selected = sections.find((s) => s.id === section);

  return (
    <main className="min-h-screen bg-slate-950 px-3 py-6 text-white sm:px-5 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="text-sm text-emerald-300">← TownMarket</Link>
          <button onClick={handleLogout} className="rounded-lg border border-white/15 px-3 py-2 text-sm text-slate-200">Logout</button>
        </div>

        <header className="mt-7 rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-400/10 to-white/[0.03] p-6 sm:p-8">
          <span className="rounded-full border border-emerald-300/30 bg-emerald-300/10 px-3 py-1 text-xs font-semibold text-emerald-200">OWNER DASHBOARD</span>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">Admin Control Center</h1>
          <p className="mt-2 text-sm text-slate-300">Signed in as {ADMIN_EMAIL}</p><Link href="/admin/catalogue" className="mt-4 inline-flex rounded-xl bg-orange-400 px-4 py-2.5 text-sm font-bold text-slate-950">Manage Master Catalogue →</Link>
        </header>

        <nav className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
          {sections.map((item) => (
            <button key={item.id} onClick={() => setSection(item.id)} className={`rounded-2xl border p-4 text-left transition ${section === item.id ? "border-emerald-300/60 bg-emerald-300/10" : "border-white/10 bg-white/[0.04] hover:bg-white/[0.08]"}`}>
              <span className="block text-sm font-semibold">{item.title}</span>
              <span className="mt-1 block text-xs leading-5 text-slate-400">{item.hint}</span>
            </button>
          ))}
        </nav>

        <section className="mt-6 rounded-3xl border border-white/10 bg-white/[0.04] p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">{selected?.title}</h2>
              <p className="mt-1 text-xs text-slate-400">Latest 100 records • Supabase database</p>
            </div>
            <button onClick={() => void loadRows(section)} disabled={loadingRows} className="rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-60">{loadingRows ? "Loading…" : "Refresh"}</button>
          </div>

          {message && <p role="status" className="mt-4 rounded-xl border border-amber-300/20 bg-amber-300/10 p-3 text-sm text-amber-100">{message}</p>}
          {section === "fulfilment" ? <div className="mt-5 rounded-2xl border border-emerald-300/20 bg-emerald-300/5 p-5">
            <h3 className="text-lg font-bold">Vendor assignment controls</h3>
            <p className="mt-1 text-sm text-slate-400">Auto mode ko enable karne se pehle Supabase routing migration aur scheduled routing worker configure hona zaroori hai.</p>
            <label className="mt-5 flex items-center gap-3 text-sm"><input type="checkbox" checked={routingEnabled} onChange={(e) => setRoutingEnabled(e.target.checked)} className="h-5 w-5 accent-emerald-400" /> Automatic vendor assignment ON</label>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-sm text-slate-300">Vendor response window (minutes)<input type="number" min={2} max={120} value={responseMinutes} onChange={(e) => setResponseMinutes(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-white" /></label>
              <label className="text-sm text-slate-300">Maximum vendor attempts<input type="number" min={1} max={10} value={maxAttempts} onChange={(e) => setMaxAttempts(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-white" /></label>
            </div>
            <button disabled={busy} onClick={() => void saveRoutingSettings()} className="mt-5 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-bold text-slate-950 disabled:opacity-50">Save fulfilment settings</button>
          </div> : loadingRows ? <p className="py-12 text-center text-slate-400">Database se records aa rahe hain…</p> :
            rows.length === 0 ? <p className="py-12 text-center text-slate-400">Abhi is section mein koi record nahi hai.</p> :
            <div className="mt-5 space-y-3">
              {rows.map((row, index) => {
                const status = show(row.status).toLowerCase();
                const heading = row.order_code ?? row.shop_name ?? row.name ?? row.title ?? row.event_type ?? "Record";
                return (
                  <article key={String(row.id ?? index)} className="rounded-2xl border border-white/10 bg-slate-900/80 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="break-words font-semibold">{show(heading)}</h3>
                        <p className="mt-1 text-xs text-slate-400">{show(row.owner_name ?? row.phone ?? row.category ?? row.event_type)}</p>
                      </div>
                      {section !== "activity" && <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-emerald-200">{show(row.status)}</span>}
                    </div>
                    <div className="mt-3 grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
                      {section === "applications" && <><p>Phone: {show(row.phone)}</p><p>WhatsApp: {show(row.whatsapp_number)}</p><p>Email: {show(row.email)}</p><p>Category: {show(row.category)}</p><p className="sm:col-span-2">Address: {show(row.address)}</p><p className="sm:col-span-2">Message: {show(row.message)}</p></>}
                      {section === "shops" && <><p>Phone: {show(row.phone)}</p><p>Category: {show(row.category)}</p><p>Address: {show(row.address)}</p></>}
                      {section === "products" && <><p>Price: ₹{show(row.price)}</p><p>Category: {show(row.category)}</p><p>Stock: {show(row.stock_quantity)}</p><p>Status: {show(row.status)}</p><p className="sm:col-span-2">Description: {show(row.description)}</p>{Array.isArray(row.image_urls) && row.image_urls.length > 0 && <div className="flex flex-wrap gap-2 sm:col-span-2">{row.image_urls.slice(0,5).map((url: string, imageIndex: number) => <a key={url} href={url} target="_blank" rel="noreferrer" title={`Product photo ${imageIndex+1}`}><img src={url} alt={`${heading} photo ${imageIndex+1}`} className="h-20 w-20 rounded-lg border border-white/10 object-cover"/></a>)}</div>}</>}
                      {section === "orders" && <><p>Order code: {show(row.order_code)}</p><p>Customer: {show(row.customer_name)}</p><p>Phone: {show(row.customer_phone)}</p><p>Type: {show(row.order_type)}</p><p>Total: ₹{show(row.total_amount)}</p><p className="sm:col-span-2">Address: {show(row.delivery_address)}</p><p className="sm:col-span-2">Tracking token is securely stored as a hash; customers use their private tracking link.</p></>}
                      {section === "activity" && <p className="sm:col-span-2">Details: {show(row.details)}</p>}
                      <p className="text-xs text-slate-500 sm:col-span-2">Created: {showDate(row.created_at)}</p>
                    </div>
                    {section === "applications" && status === "pending" && <div className="mt-4 flex flex-wrap gap-2"><button disabled={busy} onClick={() => void changeStatus("vendor_applications", row.id, "approved")} className="rounded-lg bg-emerald-400 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-50">Approve</button><button disabled={busy} onClick={() => void changeStatus("vendor_applications", row.id, "rejected")} className="rounded-lg border border-rose-400/40 px-3 py-2 text-xs text-rose-200 disabled:opacity-50">Reject</button></div>}
                    {section === "applications" && status === "approved" && <div className="mt-4 flex flex-wrap items-center gap-2"><span className="text-xs text-emerald-200">Application approved</span><button disabled={busy} onClick={() => void regenerateVendorCode(row.id)} className="rounded-lg border border-sky-300/40 bg-sky-300/10 px-3 py-2 text-xs font-semibold text-sky-200 disabled:opacity-50">{busy ? "Please wait…" : "Regenerate Activation Code"}</button></div>}
                    {section === "applications" && status === "rejected" && <p className="mt-4 text-xs text-rose-200">Rejected application — approval actions are unavailable.</p>}
                    {section === "shops" && <div className="mt-4 flex flex-wrap gap-2">{status !== "approved" && <button disabled={busy} onClick={() => void changeStatus("shops", row.id, "approved")} className="rounded-lg bg-emerald-400 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-50">{status === "paused" || status === "suspended" ? "Reactivate Shop" : "Approve Shop"}</button>}{status === "approved" && <span className="self-center text-xs text-emerald-200">Shop is approved (vendor activation may still be pending)</span>}{status === "approved" && <button disabled={busy} onClick={() => void changeStatus("shops", row.id, "paused")} className="rounded-lg border border-amber-300/40 px-3 py-2 text-xs text-amber-200 disabled:opacity-50">Pause</button>}{status !== "suspended" && <button disabled={busy} onClick={() => void changeStatus("shops", row.id, "suspended")} className="rounded-lg border border-rose-400/40 px-3 py-2 text-xs text-rose-200 disabled:opacity-50">Suspend</button>}</div>}
                    {section === "products" && status === "pending" && <div className="mt-4 flex flex-wrap gap-2"><button disabled={busy} onClick={() => void changeStatus("products", row.id, "approved")} className="rounded-lg bg-emerald-400 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-50">Approve</button><button disabled={busy} onClick={() => void changeStatus("products", row.id, "rejected")} className="rounded-lg border border-rose-400/40 px-3 py-2 text-xs text-rose-200 disabled:opacity-50">Reject</button></div>}
                    {section === "products" && status === "approved" && <p className="mt-4 text-xs text-emerald-200">Product approved and published.</p>}
                    {section === "products" && row.pending_changes && Object.keys(row.pending_changes).length > 0 && <div className="mt-4 rounded-xl border border-amber-300/30 bg-amber-300/10 p-3"><p className="font-semibold text-amber-100">Vendor changes waiting for approval</p><pre className="mt-2 overflow-x-auto whitespace-pre-wrap text-xs text-slate-200">{JSON.stringify(row.pending_changes, null, 2)}</pre><div className="mt-3 flex flex-wrap gap-2"><button disabled={busy} onClick={() => void reviewProductChanges(row.id, "approve")} className="rounded-lg bg-emerald-400 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-50">Approve Changes</button><button disabled={busy} onClick={() => void reviewProductChanges(row.id, "reject")} className="rounded-lg border border-rose-400/40 px-3 py-2 text-xs text-rose-200 disabled:opacity-50">Reject Changes</button></div></div>}
                    {section === "products" && status === "rejected" && <p className="mt-4 text-xs text-rose-200">Product rejected. Vendor must edit and resubmit it for review.</p>}
                    {section === "orders" && status === "pending" && <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-sky-300/20 bg-sky-300/5 p-3">
                      <label className="text-xs text-slate-300">Assign vendor
                        <select value={assignmentChoice[String(row.id)] || ""} onChange={(e) => setAssignmentChoice((old) => ({ ...old, [String(row.id)]: e.target.value }))} className="ml-2 max-w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-white">
                          <option value="">Select approved shop</option>
                          {availableShops.map((shop) => <option key={String(shop.id)} value={String(shop.id)}>{show(shop.shop_name ?? shop.name)} · {show(shop.category)}</option>)}
                        </select>
                      </label>
                      <button disabled={busy || availableShops.length === 0} onClick={() => void manuallyAssignOrder(String(row.id))} className="rounded-lg bg-sky-300 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-50">Transfer order</button>
                      {availableShops.length === 0 && <span className="text-xs text-amber-200">No approved active shops found.</span>}
                    </div>}
                    {section === "orders" && (() => {
                      const delivery = row.order_type === "delivery";
                      const transitions: Record<string, string[]> = {
                        pending: ["accepted", "cancelled"],
                        accepted: ["preparing", "cancelled"],
                        preparing: ["ready", "cancelled"],
                        ready: delivery ? ["out_for_delivery", "completed", "cancelled"] : ["completed", "cancelled"],
                        out_for_delivery: ["completed", "cancelled"],
                      };
                      const labels: Record<string, string> = {
                        pending: "Naya order",
                        accepted: "Order accept hua",
                        preparing: "Taiyar ho raha hai",
                        ready: delivery ? "Dispatch ke liye taiyar" : "Pickup ke liye taiyar",
                        out_for_delivery: "Delivery ke liye nikal gaya",
                        completed: "Order poora",
                        cancelled: "Cancel",
                      };
                      const nextSteps = transitions[status] || [];
                      return <div className="mt-4 rounded-xl border border-emerald-300/20 bg-emerald-300/5 p-3">
                        <p className="text-sm font-semibold text-emerald-100">Order process</p>
                        <p className="mt-1 text-xs text-slate-300">{delivery ? "Home delivery · Payment: Cash on Delivery (COD)" : "Customer shop se pickup karega · Takeaway"}</p>
                        <p className="mt-2 text-xs text-slate-400">Agla sahi step chunein. Galat ya aage ke status ke buttons nahi dikhaye jayenge.</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {nextSteps.map(next => <button key={next} disabled={busy} onClick={() => void changeStatus("townmarket_orders", row.id, next)} className={next === "cancelled" ? "rounded-lg border border-rose-300/40 px-3 py-2 text-xs font-semibold text-rose-200 disabled:opacity-40" : "rounded-lg bg-emerald-300 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-40"}>{labels[next]}</button>)}
                          {nextSteps.length === 0 && <span className="text-xs text-emerald-200">Ye order process complete hai.</span>}
                        </div>
                      </div>;
                    })()}
                  </article>
                );
              })}
            </div>
          }
        </section>
        <p className="mt-5 text-center text-xs leading-5 text-slate-500">Vendor registration, seller verification codes and public-side permissions are separate steps still to be completed.</p>
      </div>
    </main>
  );
}
