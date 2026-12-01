import { promiseSteps } from "@/brand.config";
import { Icon } from "../Icon";
import { SectionRidgeTop } from "../RidgeLine";
import { Editable } from "../editable/Editable";
import { EditableImage } from "../editable/EditableImage";

/** „Unser Beratungsversprechen“ – dunkler Abschnitt mit Grat-Oberkante (Desktop) */
export function PromiseSection() {
  return (
    <section className="relative mt-10 hidden bg-nachtblau text-white lg:block">
      <SectionRidgeTop />
      <div className="flex flex-col gap-14 px-16 pb-24 pt-[130px]">
        <div className="flex items-end gap-16">
          <div className="flex w-[min(560px,45%)] shrink-0 flex-col gap-4">
            <p className="t-eyebrow m-0 text-eisblau">
              Unser Beratungsversprechen
            </p>
            <h2 className="t-h2 text-white">
              Wir hören zu, bevor wir Schuhe zeigen.
            </h2>
            <Editable
              k="versprechen.text"
              className="m-0 text-lg leading-relaxed text-hellblau"
            >
              Eine gute Beratung dauert so lange, wie sie dauert. Deshalb
              vereinbaren wir Termine telefonisch – dann gehört die Zeit ganz Ihnen.
            </Editable>
            <a
              href="#termin"
              className="mt-2 flex h-[54px] items-center gap-2.5 self-start rounded-full bg-logogelb px-[26px] text-base font-extrabold text-nachtblau hover:brightness-95"
            >
              <Icon name="calendar" size={20} />
              Termin vereinbaren
            </a>
          </div>
          <div className="relative h-[300px] flex-1 overflow-hidden rounded-3xl bg-black">
            <EditableImage
              k="versprechen.bild-1"
              src="/images/beratung-laufanalyse.jpg"
              alt="Laufanalyse auf dem Laufband"
              fill
              sizes="50vw"
              className="object-cover"
            />
            <div className="absolute bottom-5 left-5 h-32 w-[190px] overflow-hidden rounded-[14px] border-4 border-nachtblau">
              <EditableImage
                k="versprechen.bild-2"
                src="/images/beratung-druckmessplatte.jpg"
                alt="Fußabdruck auf der Druckmessplatte"
                fill
                sizes="190px"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <ol className="m-0 grid list-none grid-cols-4 gap-8 p-0">
          {promiseSteps.map((s, i) => (
            <li
              key={s.step}
              className="flex flex-col gap-3 border-t-2 border-logoblau pt-[22px]"
            >
              <span className="text-sm font-extrabold uppercase tracking-[0.14em] text-logogelb">
                {s.step}
              </span>
              <h3 className="t-h3 text-white">{s.title}</h3>
              <Editable
                k={`versprechen.schritt-${i + 1}`}
                className="m-0 text-base leading-relaxed text-hellblau"
              >
                {s.text}
              </Editable>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
