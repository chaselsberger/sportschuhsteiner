import type { Metadata } from "next";
import { brand } from "@/brand.config";
import { PageHero } from "@/components/PageHero";
import { getImageCredits, normalizeCredit } from "@/lib/site-content";

export const metadata: Metadata = { title: "Impressum" };

/** Fest hinterlegte Bildnachweise (Fotos, die schon im Code liegen). */
const staticCredits = [
  "Molibso",
  "Georg Steiner",
  "Manuel Bialucha",
  "Tobias Knaubert",
  "Mathäus Gartner / TVB Wilder Kaiser",
  "Ski~Mojo",
];

export default async function ImpressumPage() {
  // Zusätzlich: Copyright-Angaben von Fotos, die im Website-Editor hochgeladen wurden.
  const known = new Set(staticCredits.map(normalizeCredit));
  const uploadedCredits = (await getImageCredits()).filter(
    (c) => !known.has(normalizeCredit(c)),
  );

  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Start" }, { label: "Impressum" }]}
        title="Impressum"
      />
      <div className="page-x py-10 lg:py-16">
        <div className="mx-auto max-w-3xl rounded-3xl border border-karte-rand bg-white p-6 text-[0.9375rem] leading-relaxed lg:p-10">
          <div className="mt-8 space-y-6 text-text">
            <section>
              <h2 className="text-lg font-extrabold text-nachtblau">
                Angaben gemäß § 5 ECG
              </h2>
              <p className="mt-2">
                {brand.name}
                <br />
                {brand.owner}
                <br />
                {brand.address.street}
                <br />
                {brand.address.zip} {brand.address.city}
                <br />
                UID-Nummer: ATU74637468
                <br />
                Gewerbeberechtigung: Handelsgewerbe
              </p>
            </section>

            <section>
              <h2 className="text-lg font-extrabold text-nachtblau">Kontakt</h2>
              <p className="mt-2">
                Telefon: {brand.contact.phone}
                <br />
                E-Mail: {brand.contact.email}
              </p>
            </section>

            <section>
              <h2 className="text-lg font-extrabold text-nachtblau">
                Unternehmensgegenstand
              </h2>
              <p className="mt-2">
                Einzelhandel mit Sportschuhen und Sportartikeln, orthopädische
                Schuhversorgung und Einlagenanfertigung.
              </p>
              <p className="mt-2 text-sm text-text-muted">
                Mitglied bei der Wirtschaftskammer Österreich. Es gilt die
                Gewerbeordnung: www.ris.bka.gv.at
              </p>
            </section>

            <section>
              <h2 className="text-lg font-extrabold text-nachtblau">
                Für den Inhalt verantwortlich
              </h2>
              <p className="mt-2">{brand.owner}</p>
            </section>

            <section>
              <h2 className="text-lg font-extrabold text-nachtblau">
                Bildnachweise
              </h2>
              <ul className="mt-2 space-y-1">
                {[...staticCredits, ...uploadedCredits].map((credit) => (
                  <li key={credit}>© {credit}</li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-extrabold text-nachtblau">
                EU-Streitschlichtung
              </h2>
              <p className="mt-2 text-sm text-text-muted">
                Verbraucher haben die Möglichkeit, Beschwerden an die
                Online-Streitbeilegungsplattform der EU zu richten:{" "}
                <a
                  href="https://ec.europa.eu/consumers/odr"
                  className="underline"
                >
                  ec.europa.eu/consumers/odr
                </a>
                . Wir sind zur Teilnahme an einem Streitbeilegungsverfahren vor
                einer Verbraucherschlichtungsstelle nicht verpflichtet und nicht
                bereit, sofern dies nicht gesetzlich vorgeschrieben ist.
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
