import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/brand.config";
import { Icon, type IconName } from "@/components/Icon";
import { PageHero } from "@/components/PageHero";
import { PromiseSection } from "@/components/home/PromiseSection";
import { Editable } from "@/components/editable/Editable";
import { EditableImage } from "@/components/editable/EditableImage";

export const metadata: Metadata = {
  title: "Beratung & Service",
  description:
    "Fußanalyse mit Druckmessplatte, Einlagen nach Maß, Bootfitting seit 2006, Reparaturen und Schneeschuh-Verleih in Scheffau am Wilden Kaiser – für Kundinnen und Kunden aus Söll, Ellmau, Kufstein und Wörgl.",
};

const tel = `tel:${brand.contact.phone.replace(/\s+/g, "")}`;

type Service = {
  id: string;
  icon: IconName;
  title: string;
  intro: string;
  points?: { h: string; p: string }[];
  image?: { src: string; alt: string; position?: string };
  /** Leistung nur nach telefonischer Terminvereinbarung */
  appointment?: boolean;
};

const services: Service[] = [
  {
    id: "fussanalyse",
    icon: "footscan",
    title: "Fußanalyse",
    intro:
      "Unser Anspruch ist, den Schuh zu finden, der zu Ihrem Fuß passt wie ein Abziehbild. Dafür setzen wir mehrere Methoden ein – und nehmen uns die Zeit, die es braucht.",
    points: [
      {
        h: "Druckmessplatte für Geh-, Lauf- und Stehanalyse",
        p: "Zeigt Bewegungsmuster, Fußstellung, Gangbild und besondere Belastungen – und macht sichtbar, wie wichtig die richtige Sporteinlage ist.",
      },
      {
        h: "Klassische Fußvermessung mit Messlehre",
        p: "Wir vermessen den Fuß genau, erfassen Besonderheiten und beziehen sie in die Analyse ein.",
      },
      {
        h: "Fußsensoren zur Bewegungsanalyse",
        p: "Bis zu 22.000 Sensoren bilden ab, wie sich Fuß und Schuh in der gesamten Bewegung verhalten.",
      },
    ],
    image: {
      src: "/images/service-fussanalyse.jpg",
      alt: "Fußvermessung im Geschäft",
    },
  },
  {
    id: "einlagen",
    appointment: true,
    icon: "insole",
    title: "Einlagen nach Maß",
    intro:
      "Einlagen entlasten die Gelenke beim Sport und unterstützen die Muskulatur. Gerade geschlossene Skischuh-Schnallen erhöhen den Druck auf den Fuß – Krämpfe oder Fußsohlenbrennen können die Folge sein. Mit der richtigen Einlage beugen Sie dem vor. Sporteinlagen fertigen wir auch für Business- und Freizeitschuhe.",
    image: {
      src: "/images/service-einlagen-anpassen.webp",
      alt: "Eine Einlage wird in der Werkstatt angepasst",
      position: "50% 40%",
    },
  },
  {
    id: "bootfitting",
    appointment: true,
    icon: "ski",
    title: "Bootfitting",
    intro:
      "Seit 2006 passen wir Ski- und Tourenschuhe an, statt sie nur zu verkaufen: Schale, Innenschuh und Einlage werden aufeinander abgestimmt – bis hin zur Schaumanpassung –, bis der Schuh wirklich passt.",
    image: {
      src: "/images/kategorie-ski.jpg",
      alt: "Skischuhe im Geschäft",
      position: "50% 30%",
    },
  },
  {
    id: "laufberatung",
    icon: "run",
    title: "Laufschuh-Beratung",
    intro:
      "Lauf- und Gangbildanalyse für die passende Dämpfung und Sprengung – damit der Laufschuh zu Ihrem Fuß und zu Ihrer Strecke passt, vom Trailrun am Hintersteiner See bis zum Stadtlauf.",
    image: {
      src: "/images/beratung-laufanalyse.jpg",
      alt: "Laufanalyse auf dem Laufband",
    },
  },
  {
    id: "reparaturen",
    icon: "repair",
    title: "Reparaturen",
    intro:
      "Hochwertiges Schuhwerk ist nicht billig – und wer den perfekten Schuh gefunden hat, möchte am liebsten mit ihm alt werden. Wir reparieren, was sich zu reparieren lohnt: Schnallen, Klettbänder und Sohlenplatten, auch an Skischuhen.",
    image: {
      src: "/images/service-werkstatt.webp",
      alt: "Reparatur eines Skischuhs in der Werkstatt",
    },
  },
  {
    id: "verleih",
    icon: "snowshoe",
    title: "Schneeschuh-Verleih",
    intro:
      "Schneeschuhe und Stöcke für Touren rund um den Wilden Kaiser – zum Ausleihen oder Kaufen. Mit der Wilder Kaiser GuestCard erhalten Sie 10 % Rabatt auf den Verleih (nicht auf Einkäufe).",
    image: {
      src: "/images/hero-schneeschuh-wilder-kaiser.jpg",
      alt: "Schneeschuhwanderung vor dem Wilden Kaiser",
      position: "70% 50%",
    },
  },
];

export default function BeratungServicePage() {
  return (
    <>
      <PageHero
        crumbs={[
          { href: "/", label: "Start" },
          { label: "Beratung & Service" },
        ]}
        title="Beratung & Service"
        leadKey="beratung.lead"
        lead="Zuerst steht die Analyse – damit Sie am Ende einen Schuh tragen, der wirklich passt."
      />

      {/* Sprungmarken */}
      <nav
        aria-label="Leistungen"
        className="page-x border-b border-karte-rand bg-white py-4"
      >
        <ul className="scroll-row -mx-4 m-0 flex list-none gap-2 overflow-x-auto p-0 px-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-wrap lg:px-0">
          {services.map((s) => (
            <li key={s.id} className="shrink-0">
              <a
                href={`#${s.id}`}
                className="flex h-11 items-center gap-2 rounded-full border border-linie px-4 text-sm font-bold text-nachtblau hover:border-nachtblau"
              >
                <span className="text-linkblau">
                  <Icon name={s.icon} size={20} />
                </span>
                {s.title}
              </a>
            </li>
          ))}
          <li className="shrink-0">
            <a
              href="#physio"
              className="flex h-11 items-center gap-2 rounded-full border border-linie px-4 text-sm font-bold text-nachtblau hover:border-nachtblau"
            >
              <span className="text-linkblau">
                <Icon name="heart" size={20} />
              </span>
              Physio- &amp; Podotherapie
            </a>
          </li>
        </ul>
      </nav>

      <div className="page-x flex flex-col gap-6 py-10 lg:gap-8 lg:py-16">
        {services.map((s, i) => (
          <section
            key={s.id}
            id={s.id}
            className={`flex scroll-mt-6 flex-col overflow-hidden rounded-3xl border border-karte-rand bg-white lg:flex-row ${
              i % 2 === 1 ? "lg:flex-row-reverse" : ""
            }`}
          >
            <div className="flex flex-1 flex-col gap-4 p-6 lg:p-10">
              <span className="text-linkblau">
                <Icon name={s.icon} size={40} />
              </span>
              <h2 className="t-h3 text-nachtblau">{s.title}</h2>
              <Editable
                k={`beratung.${s.id}.text`}
                className="m-0 max-w-[640px] text-base leading-relaxed text-text"
              >
                {s.intro}
              </Editable>
              {s.appointment && (
                <p className="m-0 flex max-w-[640px] items-start gap-3 rounded-2xl bg-stein-2 p-4 text-[0.9375rem] leading-relaxed text-nachtblau">
                  <span className="mt-0.5 shrink-0 text-linkblau">
                    <Icon name="calendar" size={22} />
                  </span>
                  <span>
                    <b>Nur mit Termin.</b> Bitte vereinbaren Sie vorher
                    telefonisch einen Termin unter{" "}
                    <a href={tel} className="whitespace-nowrap font-extrabold underline">
                      {brand.contact.phoneDisplay}
                    </a>
                    .
                  </span>
                </p>
              )}
              {s.points && (
                <ul className="m-0 flex list-none flex-col gap-4 p-0">
                  {s.points.map((pt, j) => (
                    <li key={pt.h} className="flex gap-3">
                      <span className="mt-0.5 shrink-0 text-linkblau">
                        <Icon name="check" size={20} />
                      </span>
                      <span>
                        <b className="block text-nachtblau">{pt.h}</b>
                        <Editable
                          as="span"
                          k={`beratung.${s.id}.punkt-${j + 1}`}
                          className="text-[0.9375rem] leading-relaxed text-text-muted"
                        >
                          {pt.p}
                        </Editable>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {s.image && (
              <div className="relative h-[240px] lg:h-auto lg:min-h-[340px] lg:w-[44%] lg:shrink-0">
                <EditableImage
                  k={`beratung.${s.id}.bild`}
                  src={s.image.src}
                  alt={s.image.alt}
                  fill
                  sizes="(min-width: 1024px) 44vw, 100vw"
                  className="object-cover"
                  style={{ objectPosition: s.image.position ?? "50% 50%" }}
                />
              </div>
            )}
          </section>
        ))}

        <section
          id="physio"
          className="flex scroll-mt-6 flex-col gap-6 rounded-3xl bg-stein-2 p-6 lg:p-10"
        >
          <div className="flex flex-col gap-3">
            <span className="text-linkblau">
              <Icon name="heart" size={40} />
            </span>
            <h2 className="t-h3 text-nachtblau">Physio- &amp; Podotherapie</h2>
            <Editable
              k="beratung.physio.text"
              className="m-0 max-w-[760px] text-base leading-relaxed text-text-muted"
            >
              Unsere Mission ist es, Ihre Gesundheit und Ihr Wohlbefinden zu
              fördern, indem wir hochwertige Schuhe und maßgefertigte Einlagen
              bieten, die perfekt zu Ihren Bedürfnissen passen. Wir arbeiten
              mit Physiotherapeutinnen Hand in Hand zusammen, damit Ihre
              Schuhe nicht nur modisch sind, sondern auch Ihre Anforderungen
              an eine gesunde Bewegung erfüllen – auf Empfehlung von Georg und
              Martina.
            </Editable>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2 rounded-2xl border border-karte-rand bg-white p-6">
              <b className="text-nachtblau">Physio- und Podotherapie in Going</b>
              <Editable
                k="beratung.physio.kontakt-1"
                className="m-0 text-[0.9375rem] leading-relaxed text-text-muted"
              >
                Kontakt aufnehmen mit Physiotherapeutin und Podotherapeutin
                Helene.
              </Editable>
              <a
                href="https://www.physiotherapie-helenemonitzer.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex h-11 w-fit items-center gap-2 rounded-full border-2 border-nachtblau px-5 text-sm font-extrabold text-nachtblau hover:bg-stein-2"
              >
                Kontakt
                <Icon name="arrow" size={18} />
              </a>
            </div>
            <div className="flex flex-col gap-2 rounded-2xl border border-karte-rand bg-white p-6">
              <b className="text-nachtblau">Physiotherapie in Wörgl</b>
              <Editable
                k="beratung.physio.kontakt-2"
                className="m-0 text-[0.9375rem] leading-relaxed text-text-muted"
              >
                Kontakt aufnehmen mit Physiotherapeutin Silvia.
              </Editable>
              <a
                href="https://www.aguatsgfühl.at/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex h-11 w-fit items-center gap-2 rounded-full border-2 border-nachtblau px-5 text-sm font-extrabold text-nachtblau hover:bg-stein-2"
              >
                Kontakt
                <Icon name="arrow" size={18} />
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <b className="text-nachtblau">Unsere Leistungen im Überblick</b>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {[
                "Professionelle Schuhberatung und -anpassung.",
                "Maßgeschneiderte Einlagen, individuell auf Ihre Fußstruktur abgestimmt.",
                "Abwicklung über Ihr Physiotherapie-Team – bei entsprechender Zusatzversicherung können die Kosten über die Krankenkasse verrechnet werden.",
                "Breite Auswahl an qualitativ hochwertigen Schuhen in unserem Sortiment.",
              ].map((item, i) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-0.5 shrink-0 text-linkblau">
                    <Icon name="check" size={20} />
                  </span>
                  <Editable
                    as="span"
                    k={`beratung.physio.leistung-${i + 1}`}
                    className="text-[0.9375rem] leading-relaxed text-text-muted"
                  >
                    {item}
                  </Editable>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <PromiseSection />

      <div className="page-x flex flex-wrap gap-3 py-12 lg:py-16">
        <a
          href={tel}
          className="flex h-14 items-center gap-2.5 rounded-full bg-logogelb px-7 font-extrabold text-nachtblau hover:brightness-95"
        >
          <Icon name="phone" size={20} />
          Termin vereinbaren: {brand.contact.phoneDisplay}
        </a>
        <Link
          href="/sortiment"
          className="flex h-14 items-center gap-2.5 rounded-full border-2 border-nachtblau px-7 font-extrabold text-nachtblau hover:bg-white"
        >
          Zum Sortiment
          <Icon name="arrow" size={20} />
        </Link>
      </div>
    </>
  );
}
