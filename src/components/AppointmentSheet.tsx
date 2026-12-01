"use client";

import { brand } from "@/brand.config";
import { BottomSheet } from "./BottomSheet";
import { Icon } from "./Icon";

const tel = `tel:${brand.contact.phone.replace(/\s+/g, "")}`;

/**
 * Termine werden ausschließlich telefonisch vereinbart – kein Formular,
 * kein E-Mail- oder WhatsApp-Versand.
 */
export function AppointmentSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Termin vereinbaren">
      <div className="space-y-4">
        <p className="m-0 text-base leading-relaxed text-text">
          Termine vereinbaren wir persönlich am Telefon – rufen Sie uns einfach
          an. Für Skischuhe, Tourenskischuhe und Sporteinlagen ist ein Termin
          immer nötig.
        </p>

        <a
          href={tel}
          className="flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-logogelb px-6 text-lg font-extrabold text-nachtblau hover:brightness-95"
        >
          <Icon name="phone" size={22} />
          {brand.contact.phoneDisplay}
        </a>

        <p className="m-0 text-sm text-text-muted">
          Gerne auch außerhalb der Öffnungszeiten nach telefonischer
          Vereinbarung.
        </p>
      </div>
    </BottomSheet>
  );
}
