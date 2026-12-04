import Link from "next/link";
import { Icon } from "../Icon";
import { MountainMark } from "../MountainMark";
import { HeroRidge, HeroRidgeMobile } from "../RidgeLine";
import { getHeroImage } from "@/lib/hero-image";
import { Editable } from "../editable/Editable";
import { EditableImage } from "../editable/EditableImage";

/**
 * Einstieg. Desktop: Text links auf Nachtblau, Foto rechts, Grat-Linie mit
 * wanderndem Schuh als Kante zum nächsten Abschnitt. Mobil: Foto oben mit
 * Grat, Text darunter.
 */
export function HomeHero() {
  const heroImage = getHeroImage();
  return (
    <section className="relative flex flex-col bg-nachtblau text-white lg:min-h-[780px] lg:flex-row">
      <div className="relative z-[2] flex flex-col gap-4 px-4 pb-[34px] pt-3 sm:px-8 lg:w-[54%] lg:shrink-0 lg:gap-[26px] lg:pb-[190px] lg:pl-16 lg:pr-10 lg:pt-[72px] xl:w-[640px] xl:pr-4">
        <MountainMark width={190} className="h-auto w-[110px] lg:w-[190px]" />
        <p className="t-eyebrow m-0 hidden text-eisblau lg:block">
          Sportschuh-Fachgeschäft · Bootfitting seit 2006
        </p>
        <p className="m-0 w-fit rounded-full bg-logogelb px-5 py-1.5 text-sm font-extrabold uppercase tracking-[0.14em] text-nachtblau">
          Gut zu Fuß.
        </p>
        <h1 className="t-h1 text-white">
          Auf dem richtigen <span className="mark-gelb">Fuß</span> erwischt.
        </h1>
        {/* Mobil und Desktop teilen sich eine Kennung: wird der Text geändert, gilt er für beide. */}
        <Editable
          k="start.hero.text"
          className="m-0 text-base leading-relaxed text-[#D6E6EC] lg:hidden"
        >
          Fußanalyse, Einlagen nach Maß und Beratung, die sich Zeit nimmt – in
          Scheffau am Wilden Kaiser.
        </Editable>
        <Editable
          k="start.hero.text"
          className="m-0 hidden max-w-[500px] text-[1.1875rem] leading-relaxed text-[#D6E6EC] lg:block"
        >
          Fußanalyse auf der Druckmessplatte, Einlagen nach Maß und Beratung,
          die sich Zeit nimmt. Qualitätsprodukte für jeden Fuß.
        </Editable>
        <div className="flex flex-col gap-3.5 lg:mt-1.5 lg:flex-row lg:flex-wrap">
          <a
            href="#termin"
            className="flex h-[54px] items-center justify-center gap-2.5 rounded-full bg-logogelb px-7 text-base font-extrabold text-nachtblau hover:brightness-95 lg:h-14"
          >
            <Icon name="calendar" size={20} />
            Beratungstermin vereinbaren
          </a>
          <Link
            href="/shop"
            className="hidden h-14 items-center gap-2.5 rounded-full border-2 border-logoblau px-[26px] text-base font-extrabold text-white hover:bg-white/5 lg:flex"
          >
            Einzelstücke im Shop
            <Icon name="arrow" size={20} />
          </Link>
        </div>
      </div>

      <div className="relative order-first h-[300px] overflow-hidden sm:h-[420px] lg:order-none lg:h-auto lg:flex-1">
        <EditableImage
          k="start.hero.bild"
          key={heroImage.src}
          src={heroImage.src}
          alt={heroImage.alt}
          fill
          preload
          sizes="(min-width: 1280px) calc(100vw - 640px), (min-width: 1024px) 46vw, 100vw"
          quality={90}
          className="object-cover object-[60%_40%] lg:object-[50%_40%]"
        />
        <div className="absolute right-10 top-10 hidden items-center gap-3.5 rounded-[18px] bg-[rgba(244,241,234,0.94)] px-5 py-4 text-nachtblau lg:flex">
          <span className="text-linkblau">
            <Icon name="snowshoe" size={36} />
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-[0.9375rem] font-extrabold">
              Schneeschuh-Verleih
            </span>
            <span className="text-[0.875rem] text-text-muted">
              10 % Rabatt auf den Verleih mit GuestCard
            </span>
          </span>
        </div>
        <div className="lg:hidden">
          <HeroRidgeMobile />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 z-[3] hidden lg:flex lg:flex-col lg:justify-end">
        <HeroRidge />
      </div>
    </section>
  );
}
