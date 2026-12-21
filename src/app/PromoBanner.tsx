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
    <aside aria-label="Town Basket promotion" className="town-basket-promo relative isolate my-3 overflow-hidden rounded-2xl border border-emerald-900/10 bg-gradient-to-r from-[#073f32] via-[#0b6848] to-[#15915b] px-4 py-3 text-white shadow-sm sm:px-5 sm:py-3">
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full border-[22px] border-white/10" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-24 h-44 w-44 rounded-full bg-lime-300/10 blur-2xl" />
      <div className="relative flex flex-row items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-[.12em] text-emerald-100">
            <Megaphone size={11} /> {eyebrow}
          </span>
          <h2 className="mt-1 text-sm font-black leading-tight sm:text-base">{title}</h2>
          <p className="mt-1 max-w-xl text-[10px] leading-snug text-emerald-50/85 sm:text-xs">{description}</p>
        </div>
        <Link href={href} className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1 rounded-lg bg-white px-3 py-2 text-[10px] font-extrabold text-[#075238] shadow transition hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          <Store size={13} /> {buttonText} <ArrowUpRight size={13} />
        </Link>
      </div>
      <span className="sr-only">Sponsored promotional space for local businesses on Town Basket.</span>
    </aside>
  );
}
