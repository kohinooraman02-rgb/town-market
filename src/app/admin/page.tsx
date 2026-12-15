"use client";

import Link from "next/link";

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="text-sm text-emerald-300 hover:text-emerald-200">
          ← Back to TownMarket
        </Link>
        <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-xs font-semibold tracking-wide text-amber-200">
              SETUP IN PROGRESS
            </span>
            <span className="text-xs text-slate-400">TownMarket · Admin</span>
          </div>
          <h1 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
            Admin Control Center
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-300">
            Vendor applications, shop approvals and product reviews will appear here.
            Admin sign-in and secure database access must be configured before private
            application data is displayed.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              ["Vendor Applications", "Review new shop registration requests."],
              ["Shop Approvals", "Approve, pause or reject vendor shops."],
              ["Product Reviews", "Review products before they go live."],
              ["Activity & Alerts", "Track new applications and admin actions."],
            ].map(([title, description]) => (
              <section key={title} className="rounded-2xl border border-white/10 bg-slate-900/80 p-5">
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-slate-300">
                  Coming next
                </span>
                <h2 className="mt-3 font-semibold">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
              </section>
            ))}
          </div>
          <div className="mt-8 rounded-2xl border border-emerald-300/20 bg-emerald-300/5 p-5">
            <h2 className="font-semibold text-emerald-200">Security first</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              This page does not expose vendor records yet. Next we will add admin
              authentication and server-side permissions, then connect the dashboard
              to the Supabase tables.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
