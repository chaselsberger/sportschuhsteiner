"use client";

import { useEffect, useState } from "react";
import { brand } from "@/brand.config";
import { type Product, euro } from "@/lib/product-types";
import { BottomSheet } from "../BottomSheet";
import { Icon } from "../Icon";

/**
 * Kaufen (Stripe Checkout, Menge immer 1 – Einzelstück) / Reservieren
 * (Paar wird telefonisch zurückgelegt).
 */
export function ProductActions({ product }: { product: Product }) {
  const [open, setOpen] = useState<null | "reservieren">(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkoutAbgebrochen, setCheckoutAbgebrochen] = useState(false);

  useEffect(() => {
    // Nur clientseitig lesbar (SSR kennt die Query nicht) – daher erst nach dem Mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCheckoutAbgebrochen(
      new URLSearchParams(window.location.search).get("checkout") ===
        "abgebrochen",
    );
  }, []);

  async function handleKaufen() {
    setCheckoutError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: product.slug }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error ?? "Checkout fehlgeschlagen.");
      }
      window.location.href = data.url;
    } catch {
      setCheckoutError(
        "Der Checkout konnte nicht gestartet werden. Bitte versuchen Sie es erneut oder reservieren Sie das Paar.",
      );
      setLoading(false);
    }
  }


  return (
    <>
      {/* Desktop */}
      <div className="hidden flex-col gap-2.5 lg:flex">
        {checkoutAbgebrochen && (
          <p className="m-0 rounded-xl bg-[#fff6e0] px-4 py-3 text-[0.875rem] text-nachtblau">
            Zahlung abgebrochen – Sie können es jederzeit erneut versuchen.
          </p>
        )}
        <button
          type="button"
          onClick={handleKaufen}
          disabled={loading}
          className="flex h-[60px] items-center justify-center gap-3 rounded-full bg-nachtblau text-[1.0625rem] font-extrabold text-white hover:bg-tiefblau disabled:opacity-60"
        >
          <Icon name={loading ? "loading" : "bag"} size={22} />
          {loading ? "Weiter zur Kasse …" : "Jetzt kaufen"}
        </button>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleKaufen}
            disabled={loading}
            className="h-[54px] rounded-full bg-black text-base font-extrabold text-white disabled:opacity-60"
          >
            Apple Pay
          </button>
          <button
            type="button"
            onClick={handleKaufen}
            disabled={loading}
            className="h-[54px] rounded-full border border-text bg-white text-base font-extrabold text-text disabled:opacity-60"
          >
            Google Pay
          </button>
        </div>
        {checkoutError && (
          <p className="m-0 text-[0.875rem] text-[#b3261e]">{checkoutError}</p>
        )}
        <button
          type="button"
          onClick={() => setOpen("reservieren")}
          className="flex h-14 items-center justify-center gap-2.5 rounded-full border-2 border-nachtblau text-base font-extrabold text-nachtblau hover:bg-white"
        >
          <Icon name="store" size={22} />
          Reservieren &amp; im Geschäft anprobieren
        </button>
        <p className="m-0 flex items-center justify-center gap-2 text-[0.875rem] text-text-muted">
          <span
            aria-hidden="true"
            className="pulse-dot inline-block h-2 w-2 rounded-full bg-[#58C878]"
          />
          48 Stunden für Sie zurückgelegt · kostenlos und unverbindlich
        </p>
      </div>

      {/* Mobil: feste Leiste unten */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 flex flex-col gap-2.5 border-t border-karte-rand bg-white px-4 pt-3.5 lg:hidden"
        style={{ paddingBottom: "calc(14px + env(safe-area-inset-bottom))" }}
      >
        {checkoutAbgebrochen && (
          <p className="m-0 rounded-xl bg-[#fff6e0] px-3.5 py-2.5 text-[0.875rem] text-nachtblau">
            Zahlung abgebrochen – erneut versuchen?
          </p>
        )}
        {checkoutError && (
          <p className="m-0 text-[0.875rem] text-[#b3261e]">{checkoutError}</p>
        )}
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={handleKaufen}
            disabled={loading}
            className="h-[54px] flex-1 rounded-full bg-black text-base font-extrabold text-white disabled:opacity-60"
          >
            Apple Pay
          </button>
          <button
            type="button"
            onClick={handleKaufen}
            disabled={loading}
            className="flex h-[54px] flex-1 items-center justify-center gap-2 rounded-full bg-nachtblau text-base font-extrabold text-white disabled:opacity-60"
          >
            <Icon name={loading ? "loading" : "bag"} size={20} />
            {loading ? "Weiter …" : "Kaufen"}
          </button>
        </div>
        <button
          type="button"
          onClick={() => setOpen("reservieren")}
          className="flex h-11 items-center justify-center gap-2 text-sm font-extrabold text-nachtblau"
        >
          <Icon name="store" size={20} />
          Reservieren &amp; im Geschäft probieren
        </button>
      </div>

      <BottomSheet
        open={open !== null}
        onClose={() => setOpen(null)}
        title="Paar reservieren"
      >
        <div className="flex flex-col gap-4">
          <p className="m-0 text-[0.9375rem] leading-relaxed text-text-muted">
            Wir legen Ihnen das Paar 48 Stunden kostenlos und unverbindlich
            zurück – anprobieren mit Beratung inklusive.
          </p>
          <p className="m-0 text-[0.875rem] leading-relaxed text-text-muted">
            Hinweis: Da es sich um ein Restposten-Einzelstück handelt, ist die
            Rückgabe ausgeschlossen.
          </p>
          <div className="flex items-center gap-3 rounded-2xl border border-karte-rand bg-white p-3.5">
            <span className="flex h-11 items-center rounded-[10px] bg-nachtblau px-3.5 font-extrabold text-white">
              EU {product.size}
            </span>
            <span className="text-sm leading-snug">
              <b className="text-nachtblau">
                {product.brand} {product.model}
              </b>
              <br />
              {euro(product.price)}
            </span>
          </div>
          <a
            href={`tel:${brand.contact.phone.replace(/\s+/g, "")}`}
            className="flex h-[52px] items-center justify-center gap-2 rounded-full bg-logogelb font-extrabold text-nachtblau"
          >
            <Icon name="phone" size={20} />
            Telefonisch reservieren: {brand.contact.phoneDisplay}
          </a>
        </div>
      </BottomSheet>
    </>
  );
}
