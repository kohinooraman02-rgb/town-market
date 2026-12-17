"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const categories = ["Grocery", "Clothing", "Electronics", "Food & Restaurant", "Medical", "Hardware", "Beauty & Personal Care", "Other"];

export default function VendorRegisterPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [redirectIn, setRedirectIn] = useState(5);

  useEffect(() => {
    if (!success) return;
    setRedirectIn(5);
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, 5 - Math.floor((Date.now() - startedAt) / 1000));
      setRedirectIn(remaining);
      if (remaining === 0) {
        window.clearInterval(timer);
        sessionStorage.setItem("townmarket-toast", "Aapki shop registration request successfully submit ho gayi hai.");
        router.push("/");
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [success, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch("/api/vendor-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Application submit nahi hui.");
      setSuccess(true);
      event.currentTarget.reset();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error. Dobara try karein.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:py-12">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-emerald-300/25 bg-emerald-300/10 px-4 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-300/20">← Back to Explore Market</Link>
        <div className="mt-6 rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-400/10 to-white/[0.03] p-6 sm:p-9">
          <span className="text-xs font-bold tracking-[0.2em] text-emerald-300">TOWNMARKET SELLER NETWORK</span>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Apni dukaan register karein</h1>
          <p className="mt-3 text-sm leading-6 text-slate-300">Details bhejein. Owner aapki application check karke aapse contact karega. Approval ke baad hi shop listing aage badhegi.</p>

          {success ? (
            <div className="mt-7 rounded-2xl border border-emerald-300/30 bg-emerald-300/10 p-5">
              <h2 className="text-xl font-bold text-emerald-200">Application submit ho gayi!</h2>
              <p className="mt-2 text-sm leading-6 text-slate-200">Aapki request TownMarket owner ko mil gayi hai. Verification ke liye aapse diye gaye number par contact kiya jayega. Approval milne tak dobara form bharne ki zaroorat nahi hai.</p>
              <p className="mt-4 text-sm font-semibold text-emerald-200">Aap {redirectIn} second mein automatically Explore Market par pahunch jayenge…</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-emerald-300 transition-all duration-300" style={{ width: `${((5 - redirectIn) / 5) * 100}%` }} /></div>
              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <button onClick={() => { sessionStorage.setItem("townmarket-toast", "Aapki shop registration request successfully submit ho gayi hai."); router.push("/"); }} className="rounded-xl bg-emerald-300 px-4 py-3 text-sm font-bold text-slate-950">Explore Market abhi kholen →</button>
                <button onClick={() => setSuccess(false)} className="rounded-xl border border-emerald-300/30 px-4 py-3 text-sm">Ek aur application</button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-7 space-y-4">
              <label className="block text-sm text-slate-200">Aapka poora naam *
                <input name="owner_name" required minLength={2} maxLength={80} autoComplete="name" className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-400" placeholder="Jaise: Rahul Sharma" />
              </label>
              <label className="block text-sm text-slate-200">Dukaan / business ka naam *
                <input name="shop_name" required minLength={2} maxLength={100} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-400" placeholder="Dukaan ka naam" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm text-slate-200">Mobile number *
                  <input name="phone" required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-400" placeholder="10 digit number" />
                </label>
                <label className="block text-sm text-slate-200">WhatsApp number *
                  <input name="whatsapp_number" required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-400" placeholder="10 digit number" />
                </label>
              </div>
              <label className="block text-sm text-slate-200">Email (required for vendor login)
                <input name="email" type="email" required maxLength={254} autoComplete="email" className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-400" placeholder="name@example.com" />
              </label>
              <label className="block text-sm text-slate-200">Business category *
                <select name="category" required defaultValue="" className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-400">
                  <option value="" disabled>Category select karein</option>
                  {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
              </label>
              <label className="block text-sm text-slate-200">Dukaan ka poora address / area *
                <textarea name="address" required minLength={5} maxLength={300} rows={3} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-400" placeholder="Mohalla, road, landmark, Kherli…" />
              </label>
              <label className="block text-sm text-slate-200">Extra details (optional)
                <textarea name="message" maxLength={1000} rows={3} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-400" placeholder="Aap kya products ya services dete hain?" />
              </label>
              <div aria-hidden="true" className="hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
              {error && <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</p>}
              <button disabled={busy} className="w-full rounded-xl bg-emerald-400 px-5 py-3.5 font-bold text-slate-950 disabled:opacity-60">{busy ? "Application bheji ja rahi hai…" : "Submit Shop Application"}</button>
              <p className="text-xs leading-5 text-slate-500">Submit karne par aap TownMarket ko application review aur verification ke liye diye gaye contact details par sampark karne ki permission dete hain.</p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
