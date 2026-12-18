"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { ArrowLeft, ShieldCheck, Smartphone } from "lucide-react";

let browserClient: SupabaseClient | null = null;
function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!browserClient) browserClient = createClient(url, key);
  return browserClient;
}

export default function CustomerLoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const client = getSupabase();
    if (!client) return;
    client.auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/account");
    });
  }, [router]);

  async function sendOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setMessage("");
    if (!/^[6-9]\d{9}$/.test(phone)) { setError("Sahi 10 digit Indian mobile number daalein."); return; }
    if (name.trim().length < 2) { setError("Apna naam daalein."); return; }
    const client = getSupabase();
    if (!client) { setError("Account service configure nahi hai. Support se contact karein."); return; }
    setBusy(true);
    const { error: authError } = await client.auth.signInWithOtp({
      phone: "+91" + phone,
      options: { shouldCreateUser: true, data: { full_name: name.trim(), account_type: "customer" } },
    });
    setBusy(false);
    if (authError) {
      setError(authError.message.toLowerCase().includes("phone") || authError.message.toLowerCase().includes("sms")
        ? "Mobile OTP service abhi configure nahi hai. Thodi der baad try karein."
        : authError.message);
      return;
    }
    setStep("otp");
    setMessage("OTP SMS se bhej diya gaya hai. Apna message check karein.");
  }

  async function verifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setMessage("");
    if (!/^\d{6}$/.test(otp)) { setError("6 digit OTP daalein."); return; }
    const client = getSupabase();
    if (!client) { setError("Account service available nahi hai."); return; }
    setBusy(true);
    const { error: authError } = await client.auth.verifyOtp({ phone: "+91" + phone, token: otp, type: "sms" });
    setBusy(false);
    if (authError) { setError("OTP galat ya expire ho gaya. Dobara check karein."); return; }
    router.replace("/account");
    router.refresh();
  }

  async function resendOtp() {
    setError(""); setMessage(""); setBusy(true);
    const client = getSupabase();
    const { error: authError } = client
      ? await client.auth.signInWithOtp({ phone: "+91" + phone, options: { shouldCreateUser: true, data: { full_name: name.trim(), account_type: "customer" } } })
      : { error: new Error("Account service unavailable") };
    setBusy(false);
    if (authError) setError("OTP dobara nahi bhej paaye. Thodi der baad try karein.");
    else setMessage("Naya OTP bhej diya gaya hai.");
  }

  return (
    <main className="min-h-screen bg-[#f4f8f3] px-4 py-8 text-slate-900 sm:grid sm:place-items-center">
      <section className="mx-auto w-full max-w-md overflow-hidden rounded-[28px] border border-emerald-100 bg-white shadow-xl shadow-emerald-950/5">
        <div className="bg-gradient-to-br from-[#0b5638] via-[#137a49] to-[#1d9258] px-6 py-7 text-white">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-50"><ArrowLeft size={16}/> Town Basket</Link>
          <div className="mt-8 grid h-14 w-14 place-items-center rounded-2xl bg-white/15 text-[#ffb34b]"><Smartphone size={28}/></div>
          <p className="mt-4 text-xs font-black tracking-[.2em] text-orange-200">CUSTOMER ACCOUNT</p>
          <h1 className="mt-2 text-3xl font-black">{step === "phone" ? "Welcome to Town Basket" : "Verify your number"}</h1>
          <p className="mt-2 text-sm leading-6 text-emerald-50">{step === "phone" ? "Mobile number se secure login ya naya account banayein." : "+91 " + phone + " par bheja OTP enter karein."}</p>
        </div>
        <div className="p-6 sm:p-7">
          {step === "phone" ? <form onSubmit={sendOtp} className="space-y-4">
            <label className="block text-sm font-bold">Your name<input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} required minLength={2} maxLength={80} placeholder="Apna naam" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-600"/></label>
            <label className="block text-sm font-bold">Mobile number<div className="mt-2 flex overflow-hidden rounded-xl border border-slate-200 focus-within:border-emerald-600"><span className="grid place-items-center border-r bg-slate-50 px-4 text-sm font-bold text-slate-600">+91</span><input aria-label="10 digit mobile number" autoComplete="tel-national" inputMode="numeric" value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,"").slice(0,10))} required placeholder="10 digit mobile number" className="min-w-0 flex-1 px-4 py-3 outline-none"/></div></label>
            <button disabled={busy} className="w-full rounded-xl bg-[#137a49] px-4 py-3.5 font-black text-white shadow-lg shadow-emerald-900/10 disabled:opacity-60">{busy?"OTP bhej rahe hain…":"Continue with OTP"}</button>
            <p className="text-center text-xs leading-5 text-slate-500">Continue karne par aap SMS ke zariye bheje gaye OTP se apna mobile number verify karenge.</p>
          </form> : <form onSubmit={verifyOtp} className="space-y-4">
            <label className="block text-sm font-bold">6 digit OTP<input autoFocus autoComplete="one-time-code" inputMode="numeric" maxLength={6} value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,"").slice(0,6))} placeholder="••••••" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-4 text-center text-2xl font-black tracking-[.5em] outline-none focus:border-emerald-600"/></label>
            <button disabled={busy} className="w-full rounded-xl bg-[#137a49] px-4 py-3.5 font-black text-white disabled:opacity-60">{busy?"Verify ho raha hai…":"Verify & Login"}</button>
            <button type="button" disabled={busy} onClick={()=>void resendOtp()} className="w-full py-2 text-sm font-bold text-emerald-700">OTP dobara bhejein</button>
            <button type="button" onClick={()=>{setStep("phone");setOtp("");setMessage("");setError("");}} className="w-full text-sm text-slate-500">Mobile number badlein</button>
          </form>}
          {message && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
          {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          <div className="mt-6 flex items-center justify-center gap-2 border-t border-slate-100 pt-5 text-xs text-slate-500"><ShieldCheck size={15} className="text-emerald-700"/> Secure mobile verification</div>
        </div>
      </section>
    </main>
  );
}
