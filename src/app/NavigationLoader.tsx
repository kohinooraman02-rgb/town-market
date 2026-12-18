"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const journey = ["India", "Rajasthan", "Alwar", "Kherli"];

export default function NavigationLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const startedAt = useRef(0);
  const fallbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef(false);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const destination = new URL(anchor.href, window.location.href);
      if (destination.origin !== window.location.origin) return;
      if (destination.pathname === window.location.pathname && destination.search === window.location.search) return;

      pending.current = true;
      startedAt.current = Date.now();
      setStep(0);
      setVisible(true);
      if (fallbackTimer.current) clearTimeout(fallbackTimer.current);
      fallbackTimer.current = setTimeout(() => {
        pending.current = false;
        setVisible(false);
      }, 12000);
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  useEffect(() => {
    if (!pending.current) return;
    if (hideTimer.current) clearTimeout(hideTimer.current);
    const remaining = Math.max(0, 850 - (Date.now() - startedAt.current));
    hideTimer.current = setTimeout(() => {
      pending.current = false;
      setVisible(false);
      if (fallbackTimer.current) clearTimeout(fallbackTimer.current);
    }, remaining);
  }, [pathname]);

  useEffect(() => {
    if (!visible) return;
    const interval = setInterval(() => setStep((current) => (current + 1) % journey.length), 520);
    return () => clearInterval(interval);
  }, [visible]);

  useEffect(() => () => {
    if (fallbackTimer.current) clearTimeout(fallbackTimer.current);
    if (hideTimer.current) clearTimeout(hideTimer.current);
  }, []);

  if (!visible) return null;

  return (
    <div className="tm-navigation-loader" role="status" aria-live="polite" aria-label="Town Basket is opening">
      <div className="tm-loader-card">
        <div className="tm-loader-brand">
          <img className="tm-loader-logo-image" src="/town-basket-icon.svg" alt="" />
          <span>Town<span>Market</span><small>APNO SHEHAR, APNI MARKET</small></span>
        </div>
        <div className="tm-globe-scene" aria-hidden="true">
          <div className="tm-orbit tm-orbit-one" />
          <div className="tm-orbit tm-orbit-two" />
          <div className="tm-globe">
            <span className="tm-continent tm-continent-one" />
            <span className="tm-continent tm-continent-two" />
            <span className="tm-globe-shine" />
          </div>
          <span className="tm-map-pin">⌖</span>
          <span className="tm-signal tm-signal-one" />
          <span className="tm-signal tm-signal-two" />
        </div>
        <p className="tm-loader-kicker">YOUR TOWN. YOUR MARKET.</p>
        <h2>Apni local duniya<br /><em>khul rahi hai…</em></h2>
        <div className="tm-journey">
          {journey.map((place, index) => (
            <span className={index <= step ? "active" : ""} key={place}>{place}</span>
          ))}
        </div>
        <div className="tm-loader-track"><i style={{ width: `${25 + step * 25}%` }} /></div>
        <p className="tm-loader-caption">Connecting you to Kherli&apos;s local shops &amp; services</p>
      </div>
    </div>
  );
}
