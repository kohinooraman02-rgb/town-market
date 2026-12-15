"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function VendorActivatePage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!success) return;
    const timer = window.setTimeout(() => {
      sessionStorage.setItem("townmarket-toast", "Aapki shop activate ho gayi hai.");
      router.push("/");
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [success, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/vendor-activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, phone })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Activation nahi hui.");
      setSuccess(true);
      setMessage(result.message || "Shop activate ho gayi.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Network error. Dobara try karein.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-lg rounded-3xl border border-white/10 bg-white/[0.05] p-7 shadow-2xl">
        <Link href="/" className="text-sm font-semibold text-emerald-300">← Back to Explore Market</Link>
        <p className="mt-8 text-xs font-bold tracking-[0.2em] text-emerald-300">TOWNMARKET SELLER NETWORK</p>
        <h1 className="mt-3 text-3xl font-bold">Activate Your Shop</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">Admin se mila 8-character Approval Code aur application mein diya hua registered mobile number daalein.</p>
        {success ? (
          <div role="status" className="mt-7 rounded-2xl border border-emerald-300/30 bg-emerald-300/10 p-5">
            <h2 className="font-bold text-emerald-200">Activation successful!</h2>
            <p className="mt-2 text-sm">{message}</p>
            <p className="mt-3 text-sm text-emerald-200">5 second mein Explore Market par redirect honge…</p>
            <button onClick={() => router.push("/")} className="mt-4 rounded-xl bg-emerald-300 px-4 py-3 font-bold text-slate-950">Explore Market abhi kholen →</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-7 space-y-4">
            <label className="block text-sm text-slate-200">Approval Code
              <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-F0-9]/g, "").slice(0, 8))} required minLength={8} maxLength={8} autoComplete="one-time-code" placeholder="8-character code" className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 font-mono uppercase tracking-widest outline-none focus:border-emerald-400" />
            </label>
            <label className="block text-sm text-slate-200">Registered mobile number
              <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} required inputMode="numeric" pattern="[6-9][0-9]{9}" minLength={10} maxLength={10} placeholder="10 digit mobile number" className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-400" />
            </label>
            {message && <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-200">{message}</p>}
            <button disabled={busy} className="w-full rounded-xl bg-emerald-300 px-5 py-3.5 font-bold text-slate-950 disabled:opacity-60">{busy ? "Activating…" : "Activate My Shop"}</button>
          </form>
        )}
        <p className="mt-5 text-xs leading-5 text-slate-500">Code 7 din tak valid hai aur sirf ek baar use ho sakta hai. Code ya mobile number kaam na kare to TownMarket Admin se sampark karein.</p>
      </div>
    </main>
  );
}
