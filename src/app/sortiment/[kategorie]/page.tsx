import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { appointmentRequiredCategories, brand, categories } from "@/brand.config";
import { Icon } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";
import { Editable } from "@/components/editable/Editable";
import { EditableImage } from "@/components/editable/EditableImage";
import { ProductCard } from "@/components/ProductCard";
import { badgeFor } from "@/lib/product-types";
import { getPublishedProductsByCategory } from "@/lib/products";

const descriptions: Record<(typeof categories)[number]["slug"], string> = {
  laufschuhe:
    "Passende Schuhe für jeden Tag – für die Runde am Morgen und den langen Lauf am Wochenende. Mit Gangbildanalyse zur passenden Dämpfung.",
  trailschuhe:
    "Griffige Profile und stabiler Halt für unwegsames Gelände rund um den Wilden Kaiser.",
  wanderschuhe:
    "Über Stock und über Stein – der passende Schuh fürs Bergerlebnis, von der Hüttenwanderung bis zur Hochtour.",
  skischuhe:
    "Im Winter ist die Schale entscheidend: Der Innenschuh schmiegt sich an, die Schale gibt Halt. Mit Bootfitting seit 2006.",
  skitourenschuhe:
    "Leicht bergauf, sicher bergab – Skitourenschuhe, individuell angepasst für lange Aufstiege.",
  schneeschuhe:
    "Schneeschuhe zum Kauf oder im Verleih – mit der Wilder Kaiser GuestCard gibt es 10 % Rabatt auf den Verleih (nicht auf Einkäufe).",
  berufsschuhe:
    "Berufsschuhe für Post, Gastronomie und Pflege – den ganzen Tag bequem und sicher auf den Beinen.",
  barfussschuhe:
    "Spüren, worauf man sich bewegt: gesunde Füße und guter Grip mit hochwertigen Barfußschuhen für Erwachsene und Kinder.",
  zubehoer:
    "Alles rund um Fuß und Schuh: Bandagen, Einlagen, Glorify-Brillen und mehr – neu auch mit Ski~Mojo für entspannteres Skifahren.",
};

// Texte zu den einzelnen Schuharten, übernommen von der alten Seite
// (sport-schuh-steiner.at/produkte/…) und auf die Sie-Anrede umgestellt.
// Kategorien ohne Eintrag (z. B. Schneeschuhe) zeigen nur „Beratung zuerst“.
const details: Partial<
  Record<
    (typeof categories)[number]["slug"],
    { heading: string; paragraphs: string[] }
  >
> = {
  laufschuhe: {
    heading: "Das Fundament für Ihr Laufgefühl",
    paragraphs: [
      "Die Wahl des richtigen Laufschuhs hängt entscheidend davon ab, ob Sie vorwiegend im Gelände oder auf der Straße unterwegs sind. Um die optimale Druckverteilung zu ermitteln, setzen wir modernste Technologie ein – unsere Druckmessplatte liefert präzise Analysen für bestmögliche Ergebnisse.",
      "Gerade bei klassischen Laufschuhen ist eine individuelle Passform entscheidend. Ziel ist es, Ihr Laufgefühl zu verbessern und gleichzeitig Beschwerden im Bereich der Gelenke vorzubeugen.",
      "Wir führen eine breite Auswahl an hochwertigen Marken wie Inov8, Scarpa, Saucony, Tecnica, Craft, NNormal, New Balance und 361°.",
    ],
  },
  trailschuhe: {
    heading: "Trittsicher auf unebenem Untergrund",
    paragraphs: [
      "Im Trailrunning ist das Sohlenprofil ein wesentlicher Faktor – es sorgt für Stabilität und Trittsicherheit auf unebenem Untergrund. Am Ende gilt: Es kommt auf Ihr Fundament an.",
      "Wir führen eine breite Auswahl an hochwertigen Marken wie Inov8, Scarpa, Saucony, Tecnica, Craft, NNormal, New Balance und 361° – für jedes Laufabenteuer den passenden Schuh.",
    ],
  },
  wanderschuhe: {
    heading: "Bestens zu Fuß – bei jedem Sport",
    paragraphs: [
      "Schon beim normalen Gehen lastet das 3,5-Fache des eigenen Körpergewichts auf dem Knie, um ein Vielfaches mehr ist es beim strammen Walken oder Joggen. Deshalb kommt es auf eine optimale Passform an, um die Gelenke durch Fehlstellungen oder Vermeidungshaltung aufgrund von Schmerzen nicht zusätzlich zu belasten.",
      "Wir bieten eine große Auswahl an hochwertigen Schuhen, die im Profil auf die jeweilige Aktivität sowie auf den persönlichen Leistungslevel abgestimmt sind. Damit wir auch wirklich den perfekten Schuh finden, nutzen wir die neueste Analysesoftware und Technik – mit der derzeit besten Computersoftware am Markt.",
    ],
  },
  skischuhe: {
    heading: "Sitzt wie eine Eins",
    paragraphs: [
      "Ein Skischuh hat vor allem eins zu leisten: optimalen Halt geben – ohne einzuengen! Hier kommt es auf die ideale Kraftübertragung über den Schuh auf die Skier an. Und je besser der Schuh sitzt, desto besser sitzt auch die Fahrtechnik.",
      "Mit unserem langjährigen Know-how in Sachen individueller Fußanalyse und Boot-Fitting wedeln Sie komfortabel über die Pisten. Neben klassischen Alpin-Skischuhen verfügen wir über eine Spitzenauswahl an Rennmodellen für rasante Schwünge.",
    ],
  },
  skitourenschuhe: {
    heading: "Mit Hightech auf Hochtouren",
    paragraphs: [
      "Möchten Sie schnell sein oder genießen? Wir haben den Tourenskischuh, der Sie schmerzfrei nach oben bringt.",
    ],
  },
  berufsschuhe: {
    heading: "Hochleistung @ Work",
    paragraphs: [
      "Unsere Sicherheits- und Arbeitsschuhe von HAIX und Diadora wählen wir perfekt für Ihre Bedürfnisse und Ihre Berufsgruppe aus. Gerne veranstalten wir in Ihrer Firma einen individuellen Probiertag.",
      "Alle passen perfekt – aber welcher passt zu Ihnen? Egal ob am Bau, in der Werkstatt oder in der Produktion: Wir haben für alle Macher, Erschaffer und Handwerkshelden den passenden Sicherheitsschuh.",
    ],
  },
  barfussschuhe: {
    heading: "Barfuß durch die Welt",
    paragraphs: [
      "Über Äste, Steine, Wiesenwege, durch Waldboden, Moos oder am Weg zum Einkaufen: Ein Barfußschuh ist treuer Begleiter auf den meisten Wegen. Komfortabel und dazu auch ein Training für den ganzen Körper.",
      "Die anatomisch geformte Zehenbox gibt Raum und Platz, um verschiedensten Fehlstellungen der Füße vorzubeugen. Die flache Sohle beugt Sehnenverkürzungen vor.",
      "Qualität bieten die Marken Xero Shoes, Meindl, Five Fingers, Inov8 und unsere Lieblingsschuhe von Leguano.",
    ],
  },
  zubehoer: {
    heading: "Das Extra, das den Unterschied macht",
    paragraphs: [
      "Manchmal fehlt zum perfekten Tag nur das passende Detail: Bandagen für zusätzlichen Halt, Einlagen für ein besseres Fußgefühl, Sonnen- und Skibrillen von Glorify für klare Sicht am Berg.",
      "Dazu führen wir weiteres Zubehör rund um Schuh und Bewegung, zum Beispiel Rucksäcke, Wander- und Tourenstöcke oder Halluxsocken. Fragen Sie uns einfach, was zu Ihrem Vorhaben passt.",
    ],
  },
};

const skiMojoUrl = "https://www.ski-mojo.com";

const tel = `tel:${brand.contact.phone.replace(/\s+/g, "")}`;

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/sortiment/[kategorie]">): Promise<Metadata> {
  const { kategorie } = await params;
  const cat = categories.find((c) => c.slug === kategorie);
  if (!cat) return {};
  return {
    title: cat.label,
    description: `${descriptions[cat.slug]} ${brand.name}, Scheffau am Wilden Kaiser.`,
  };
}

export default async function KategoriePage({
  params,
}: PageProps<"/sortiment/[kategorie]">) {
  const { kategorie } = await params;
  const cat = categories.find((c) => c.slug === kategorie);
  if (!cat) notFound();

  const detail = details[cat.slug];
  const needsAppointment =appointmentRequiredCategories.includes(cat.slug);

  const products =
    brand.shopEnabled && cat.shop
      ? await getPublishedProductsByCategory(cat.shop, 4)
      : [];
  const isAccessory = cat.slug === "zubehoer";

  return (
    <>
      <PageHero
        crumbs={[
          { href: "/", label: "Start" },
          { href: "/sortiment", label: "Sortiment" },
          { label: cat.label },
        ]}
        title={cat.label}
        lead={descriptions[cat.slug]}
        leadKey={`kategorie.${cat.slug}.lead`}
      />

      <section className="page-x py-10 lg:py-16">
        {/* Bild mit festem Seitenverhältnis 4:3 (Zuschnitt der Uploads ebenfalls
            4:3, siehe lib/photo-format.ts): Der Ausschnitt bleibt auf jedem
            Bildschirm gleich, nur die Größe skaliert. Das Bild bleibt beim
            Scrollen oben stehen, wenn der Text länger ist. */}
        <div className="grid max-w-[1400px] gap-8 lg:grid-cols-2 lg:items-start lg:gap-14">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-stein lg:sticky lg:top-28">
            <EditableImage
              k={`kategorie.${cat.slug}.bild`}
              src={cat.image}
              alt=""
              fill
              sizes="(min-width: 1400px) 672px, (min-width: 1024px) 48vw, 100vw"
              className="object-cover"
              style={{ objectPosition: cat.position }}
            />
          </div>
          <div className="flex max-w-[640px] flex-col gap-4">
            <span className="text-linkblau">
              <Icon name={cat.icon} size={44} />
            </span>
            {detail && (
              <>
                <h2 className="t-h3 text-nachtblau">{detail.heading}</h2>
                {detail.paragraphs.map((text, i) => (
                  <Editable
                    key={text}
                    k={`kategorie.${cat.slug}.absatz-${i + 1}`}
                    className="m-0 text-base leading-relaxed text-text-muted"
                  >
                    {text}
                  </Editable>
                ))}
              </>
            )}
            {isAccessory && (
              <div className="mt-2 flex flex-col gap-3 rounded-2xl bg-stein-2 p-5 lg:p-6">
                <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-stein">
                  <EditableImage
                    k="kategorie.zubehoer.skimojo-bild"
                    src="/images/ski-mojo-skifahrer.webp"
                    alt="Skifahrerinnen und Skifahrer mit Ski~Mojo am Hang"
                    fill
                    sizes="(min-width: 1024px) 592px, calc(100vw - 80px)"
                    className="object-cover"
                  />
                </div>
                <span className="w-fit rounded-full bg-logogelb px-3 py-1 text-[13px] font-extrabold text-nachtblau">
                  Neu bei uns
                </span>
                <h3 className="m-0">
                  <Image
                    src="/images/ski-mojo-logo.png"
                    alt="Ski~Mojo"
                    width={379}
                    height={93}
                    className="h-auto w-[170px] lg:w-[200px]"
                  />
                </h3>
                <Editable
                  k="kategorie.zubehoer.skimojo"
                  className="m-0 text-base leading-relaxed text-text-muted"
                >
                  Ski~Mojo ist ein mechanisches System mit einstellbaren Federn,
                  das an beiden Beinen getragen und am Skischuh eingehängt wird.
                  Laut Hersteller entlastet es die Beine beim Skifahren und
                  verzögert die Ermüdung. Sprechen Sie uns gerne darauf an.
                </Editable>
                <a
                  href={skiMojoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-fit items-center gap-2 font-extrabold text-linkblau underline"
                >
                  <span>
                    Mehr zu <span className="whitespace-nowrap">Ski~Mojo</span>{" "}
                    auf ski-mojo.com
                  </span>{" "}
                  <Icon name="arrow" size={18} />
                </a>
              </div>
            )}
            {detail ? (
              <h3 className="t-h4 mt-2 text-nachtblau">{isAccessory ? "Beratung vor Ort" : "Beratung zuerst"}</h3>
            ) : (
              <h2 className="t-h3 text-nachtblau">Beratung zuerst</h2>
            )}
            <Editable
              k={`kategorie.${cat.slug}.beratung`}
              className="m-0 text-base leading-relaxed text-text-muted"
            >
              {isAccessory
                ? "Was Sie wirklich brauchen, zeigt sich im Gespräch. Kommen Sie vorbei, wir probieren gemeinsam aus, was zu Ihnen, Ihrem Fuß und Ihrem Sport passt."
                : "Welcher Schuh passt, zeigt sich am Fuß – nicht im Katalog. Wir messen, beraten und passen an, damit Sie mit einem Paar nach Hause gehen, das wirklich sitzt."}
            </Editable>
            {needsAppointment && (
              <p className="m-0 flex items-start gap-3 rounded-2xl bg-stein-2 p-4 text-[15px] leading-relaxed text-nachtblau">
                <span className="mt-0.5 shrink-0 text-linkblau">
                  <Icon name="calendar" size={22} />
                </span>
                <span>
                  <b>Nur mit Termin.</b> Bitte vereinbaren Sie vorher telefonisch
                  einen Termin unter{" "}
                  <a href={tel} className="whitespace-nowrap font-extrabold underline">
                    {brand.contact.phoneDisplay}
                  </a>
                  .
                </span>
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <a
                href={tel}
                className="flex h-[52px] items-center gap-2.5 rounded-full bg-logogelb px-6 font-extrabold text-nachtblau hover:brightness-95"
              >
                <Icon name="phone" size={20} />
                {needsAppointment
                  ? `Termin vereinbaren: ${brand.contact.phoneDisplay}`
                  : `Jetzt anrufen: ${brand.contact.phoneDisplay}`}
              </a>
              <Link
                href="/sortiment"
                className="flex h-[52px] items-center gap-2.5 rounded-full border-2 border-nachtblau px-6 font-extrabold text-nachtblau hover:bg-white"
              >
                Alle Kategorien
              </Link>
            </div>
          </div>
        </div>
      </section>

      {products.length > 0 && (
        <section className="page-x flex flex-col gap-6 pb-16">
          <div className="flex items-end justify-between gap-6">
            <h2 className="t-h3 text-nachtblau">Einzelstücke im Shop</h2>
            <Link
              href="/shop"
              className="flex items-center gap-2 font-extrabold"
            >
              Alle <Icon name="arrow" size={18} />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {products.map((p) => (
              <ProductCard
                key={p.slug}
                product={p}
                badge={badgeFor(p)}
                variant="shop"
              />
            ))}
          </div>
          {brand.isStaging && (
            <p className="m-0 text-[13px] text-grau">
              Vorschau: Produkte und Preise sind Beispieldaten.
            </p>
          )}
        </section>
      )}
    </>
  );
}
