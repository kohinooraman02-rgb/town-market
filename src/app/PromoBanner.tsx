import Link from "next/link";
import { ArrowUpRight, Megaphone, Store } from "lucide-react";

type PromoBannerProps = {
  eyebrow?: string;
  title?: string;
  description?: string;
  buttonText?: string;
  href?: string;
};

export default function PromoBanner({
  eyebrow = "TOWN BASKET PROMOTION",
  title = "Apni dukaan ko Kherli ke customers tak pahunchayein",
  description = "Apne products, offers aur shop ko Town Basket par showcase karein.",
  buttonText = "Apni dukaan jodein",
  href = "/vendor/register",
}: PromoBannerProps) {
  return (
    <aside aria-label="Town Basket promotion" className="town-basket-promo relative isolate my-6 overflow-hidden rounded-3xl border border-emerald-900/10 bg-gradient-to-r from-[#073f32] via-[#0b6848] to-[#15915b] px-5 py-6 text-white shadow-lg sm:px-8 sm:py-7">
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full border-[22px] border-white/10" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-24 h-44 w-44 rounded-full bg-lime-300/10 blur-2xl" />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-100">
            <Megaphone size={13} /> {eyebrow}
          </span>
          <h2 className="mt-3 text-xl font-black leading-tight sm:text-2xl">{title}</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-50/85">{description}</p>
        </div>
        <Link href={href} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#075238] shadow-md transition hover:-translate-y-0.5 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          <Store size={17} /> {buttonText} <ArrowUpRight size={16} />
        </Link>
      </div>
      <span className="sr-only">Sponsored promotional space for local businesses on Town Basket.</span>
    </aside>
  );
}
