"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Smartphone, UserRound } from "lucide-react";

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
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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

  function switchMode(next: "login" | "signup") {
    setMode(next);
    setError("");
    setMessage("");
    setPassword("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Sahi 10 digit Indian mobile number daalein.");
      return;
    }
    if (password.length < 8) {
      setError("Password kam se kam 8 characters ka hona chahiye.");
      return;
    }
    if (mode === "signup" && name.trim().length < 2) {
      setError("Apna naam daalein.");
      return;
    }
    const client = getSupabase();
    if (!client) {
      setError("Account service configure nahi hai. Support se contact karein.");
      return;
    }

    setBusy(true);
    const result = mode === "signup"
      ? await client.auth.signUp({
          phone: "+91" + phone,
          password,
          options: { data: { full_name: name.trim(), account_type: "customer" } },
        })
      : await client.auth.signInWithPassword({ phone: "+91" + phone, password });
    setBusy(false);

    if (result.error) {
      const lower = result.error.message.toLowerCase();
      if (mode === "signup" && (lower.includes("already") || lower.includes("registered"))) {
        setError("Is mobile number par account pehle se hai. Login karein.");
      } else if (mode === "login" && (lower.includes("invalid") || lower.includes("credentials"))) {
        setError("Mobile number ya password sahi nahi hai.");
      } else if (lower.includes("phone") || lower.includes("provider")) {
        setError("Phone login abhi Supabase mein enable nahi hai. Setup instructions ke liye admin se contact karein.");
      } else {
        setError(result.error.message);
      }
      return;
    }

    if (mode === "signup" && !result.data.session) {
      setMessage("Account request mil gayi. Supabase Phone Confirmations OFF hone chahiye; admin setup check karein.");
      return;
    }
    router.replace("/account");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#f4f8f3] px-4 py-8 text-slate-900 sm:grid sm:place-items-center">
      <section className="mx-auto w-full max-w-md overflow-hidden rounded-[28px] border border-emerald-100 bg-white shadow-xl shadow-emerald-950/5">
        <div className="bg-gradient-to-br from-[#0b5638] via-[#137a49] to-[#1d9258] px-6 py-7 text-white">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-50"><ArrowLeft size={16}/> Town Basket</Link>
          <div className="mt-8 grid h-14 w-14 place-items-center rounded-2xl bg-white/15 text-[#ffb34b]"><Smartphone size={28}/></div>
          <p className="mt-4 text-xs font-black tracking-[.2em] text-orange-200">CUSTOMER ACCOUNT</p>
          <h1 className="mt-2 text-3xl font-black">{mode === "signup" ? "Create your account" : "Welcome back!"}</h1>
          <p className="mt-2 text-sm leading-6 text-emerald-50">Mobile number aur password se aasani se {mode === "signup" ? "naya account banayein" : "login karein"}.</p>
        </div>

        <div className="p-6 sm:p-7">
          <div className="mb-5 grid grid-cols-2 rounded-xl bg-emerald-50 p-1">
            <button type="button" onClick={() => switchMode("login")} className={`rounded-lg px-3 py-2.5 text-sm font-extrabold transition ${mode === "login" ? "bg-white text-emerald-800 shadow-sm" : "text-slate-500"}`}>Login</button>
            <button type="button" onClick={() => switchMode("signup")} className={`rounded-lg px-3 py-2.5 text-sm font-extrabold transition ${mode === "signup" ? "bg-white text-emerald-800 shadow-sm" : "text-slate-500"}`}>Sign up</button>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode === "signup" && (
              <label className="block text-sm font-bold">Full name
                <span className="mt-2 flex items-center rounded-xl border border-slate-200 px-3 focus-within:border-emerald-600">
                  <UserRound size={17} className="text-slate-400"/>
                  <input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} required minLength={2} maxLength={80} placeholder="Apna naam" className="w-full px-3 py-3 outline-none"/>
                </span>
              </label>
            )}
            <label className="block text-sm font-bold">Mobile number
              <span className="mt-2 flex overflow-hidden rounded-xl border border-slate-200 focus-within:border-emerald-600">
                <span className="grid place-items-center border-r bg-slate-50 px-4 text-sm font-bold text-slate-600">+91</span>
                <input aria-label="10 digit mobile number" autoComplete="tel-national" inputMode="numeric" value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,"").slice(0,10))} required placeholder="10 digit mobile number" className="min-w-0 flex-1 px-4 py-3 outline-none"/>
              </span>
            </label>
            <label className="block text-sm font-bold">Password
              <span className="mt-2 flex items-center rounded-xl border border-slate-200 px-3 focus-within:border-emerald-600">
                <LockKeyhole size={17} className="text-slate-400"/>
                <input type={showPassword ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} maxLength={72} placeholder="Kam se kam 8 characters" className="min-w-0 w-full px-3 py-3 outline-none"/>
                <button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword ? "Hide password" : "Show password"} className="p-1 text-slate-500">{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
              </span>
            </label>
            <button disabled={busy} className="w-full rounded-xl bg-[#137a49] px-4 py-3.5 font-black text-white shadow-lg shadow-emerald-900/10 disabled:opacity-60">
              {busy ? "Please wait…" : mode === "signup" ? "Create Account" : "Login"}
            </button>
          </form>

          {message && <p role="status" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{message}</p>}
          {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs leading-5 text-slate-500">
            <p>SMS OTP ki zaroorat nahi. Apna password kisi ke saath share na karein.</p>
            <p className="mt-2">Password bhoolne par account recovery ke liye support se sampark karein.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
