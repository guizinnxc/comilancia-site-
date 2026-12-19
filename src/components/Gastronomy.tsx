import { useRef, type CSSProperties } from "react";
import { gastronomy, menuCategories } from "../content/site";
import type { GastronomyItem, ImageRef, MenuCategory } from "../types";
import {
  MOTION_CONDITIONS,
  ScrollTrigger,
  amplitudeFor,
  gsap,
  linkToScroll,
  useGSAP,
  type MotionConditions,
} from "../lib/motion";
import { useTouchLite } from "../lib/useTouchLite";
import { ArrowIcon } from "./Icons";
import { Placeholder, SafeImage } from "./SafeImage";
import { Reveal, SectionHeading } from "./ui";

// A foto chega 12% maior e assenta em 1 quando o cartão sobe ao meio da tela; com movimento reduzido, a metade.
const ZOOM = 0.12;
// Enquanto o cartão atravessa a tela, a foto corre ±5% da própria camada, mais devagar que o texto (parallax).
const PARALLAX = 5;

/*
 * Os três pratos de uma vez, em grade centralizada: foto em cima e texto embaixo. Nada anda para o lado.
 * Uma coluna no celular, duas no tablet (o terceiro fica sozinho na linha de baixo, centralizado) e três no desktop.
 */
export function Gastronomy() {
  const grade = useRef<HTMLDivElement>(null);
  const leve = useTouchLite();

  /*
   * Com os três cartões na mesma linha, eles chegam empilhados no centro e se abrem até o lugar, como cartas na mesa,
   * uma vez. O movimento é do CSS ([data-cartas], em index.css), que também o desliga em colunas menores e com movimento
   * reduzido; aqui só se marca quando a grade chega à tela. O Reveal de cada cartão cuida do fade.
   */
  useGSAP(
    () => {
      const elemento = grade.current;
      if (!elemento || leve) return;
      elemento.dataset.cartas = "fechadas";
      ScrollTrigger.create({
        trigger: elemento,
        start: "top bottom-=80px",
        once: true,
        onEnter: () => {
          elemento.dataset.cartas = "abertas";
        },
      });
      return () => {
        delete elemento.dataset.cartas;
      };
    },
    { dependencies: [leve], revertOnUpdate: true },
  );

  // Sem padding inferior: a Galeria vem em seguida, no mesmo fundo, e o padding superior dela faz a separação.
  return (
    <section id="gastronomia" className="bg-ink pt-28 md:pt-40">
      <div className="mx-auto max-w-7xl px-6 md:px-10 lg:px-12">
        <Reveal>
          <SectionHeading
            align="center"
            className="mx-auto max-w-3xl"
            eyebrow="Nossa gastronomia"
            title={
              <>
                O que vai ser <span className="italic text-champagne">hoje?</span>
              </>
            }
          />
        </Reveal>

        <div ref={grade} className="mt-14 flex flex-wrap justify-center gap-x-8 gap-y-16 md:mt-20 lg:gap-x-10">
          {gastronomy.map((item, index) => (
            <GastronomyCard key={item.id} item={item} index={index} />
          ))}
        </div>
      </div>

      {menuCategories.length > 0 && (
        <div className="mx-auto mt-28 max-w-7xl px-6 md:mt-40 md:px-10 lg:px-12">
          <MenuPreview categories={menuCategories} />
        </div>
      )}
    </section>
  );
}

/*
 * Cartão do prato. Os cartões entram em sequência, e o CTA fica na base para alinhar a linha de três.
 * Larguras: uma coluna até 639 px; duas de 640 a 1023 px (espaço de 2 rem) e três a partir de 1024 px (2,5 rem).
 * O calc() desconta o espaço entre os cartões: a linha fecha certinho e o terceiro do tablet sobra centralizado.
 * De 640 px para cima nenhum cartão passa de 23 rem, a largura do cartão no desktop: com duas colunas largas
 * (tablet deitado), a linha de cima fica junta no centro em vez de abrir as fotos além das do desktop.
 */
function GastronomyCard({ item, index }: { item: GastronomyItem; index: number }) {
  const externalProps = item.cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <Reveal
      delay={index * 0.12}
      distance={20}
      className="w-full max-w-[28rem] sm:w-[calc((100%_-_2rem)/2)] sm:max-w-[23rem] lg:w-[calc((100%_-_5rem)/3)]"
    >
      <article
        data-testid="gastronomy-card"
        style={{ "--lado": 1 - index } as CSSProperties}
        className="group flex h-full flex-col">
        <GastronomyPhoto image={item.image} label={item.title} position={item.imagePosition} />

        <div className="flex flex-1 flex-col items-center pt-8 text-center">
          <p className="text-[14px] font-medium uppercase tracking-eyebrow text-gold">{item.eyebrow}</p>
          <h3 className="mt-3 font-serif text-3xl font-medium leading-tight text-cream">{item.title}</h3>
          <p className="mb-5 mt-3 max-w-sm text-base leading-relaxed text-cream/75">{item.description}</p>
          {/* Área de toque de 44 px; o sublinhado fica só no texto. */}
          <a
            href={item.cta.href}
            {...externalProps}
            className="group/cta mt-auto inline-flex min-h-11 items-center text-[14px] font-medium uppercase tracking-[0.2em] text-gold transition-colors duration-500 hover:text-champagne"
          >
            <span className="inline-flex items-center gap-3 border-b border-gold/50 pb-1 transition-colors duration-500 group-hover/cta:border-gold">
              {item.cta.label}
              <ArrowIcon className="transition-transform duration-500 group-hover/cta:translate-x-1" />
            </span>
          </a>
        </div>
      </article>
    </Reveal>
  );
}

/*
 * Foto com profundidade, em camadas separadas para o transform de uma não disputar com o da outra: o zoom da rolagem
 * (gastronomy-zoom), o parallax da rolagem (a camada mais alta que a moldura, que corre devagar) e o zoom do mouse
 * (.card-photo, só com `hover: hover`, em index.css, que é CSS e fica num elemento que o GSAP não toca).
 * Com mouse, o scrub suavizado faz o zoom e o parallax deslizarem entre os degraus da roda.
 * A moldura existe sempre, com a mesma proporção: sem foto (image null) ela leva o quadro de reserva, e a linha não torce.
 * Em telas baixas (celular deitado) a proporção é 4:3: com 4:5 a foto ficaria mais alta que a tela.
 */
function GastronomyPhoto({
  image,
  label,
  position,
}: {
  image: ImageRef | null;
  label: string;
  position?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  // No toque (modo leve) a foto fica na escala final e parada, sem nada preso à rolagem.
  const leve = useTouchLite();

  useGSAP(
    () => {
      const frame = frameRef.current;
      const zoom = frame?.querySelector("[data-testid='gastronomy-zoom']");
      const layer = frame?.querySelector("[data-depth]");
      if (!frame || !zoom || !layer || leve) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_CONDITIONS, (context) => {
        const conditions = context.conditions as MotionConditions;
        const amplitude = amplitudeFor(conditions);
        // Zoom: do início (a foto encosta na borda de baixo da tela) até o centro dela no meio da tela.
        const zoomTween = gsap.fromTo(zoom, { scale: 1 + ZOOM * amplitude }, { scale: 1, ease: "none", force3D: true });
        const depthTween = gsap.fromTo(
          layer,
          { yPercent: -PARALLAX * amplitude },
          { yPercent: PARALLAX * amplitude, ease: "none", force3D: true },
        );
        linkToScroll(zoomTween, { trigger: frame, start: "top bottom", end: "center center" }, conditions);
        linkToScroll(depthTween, { trigger: frame, start: "top bottom", end: "bottom top" }, conditions);
      });
      return () => mm.revert();
    },
    { dependencies: [leve], revertOnUpdate: true },
  );
  const conteudo = image ? (
    <SafeImage
      src={image.src}
      alt={image.alt}
      objectPosition={position}
      sizes="(min-width: 1024px) 368px, (min-width: 640px) 50vw, 100vw"
      className="card-photo h-full w-full"
    />
  ) : (
    <Placeholder label={label} />
  );

  return (
    <div
      ref={frameRef}
      data-testid="gastronomy-photo"
      className="relative aspect-[4/3] overflow-hidden bg-graphite sm:aspect-[4/5] [@media(max-height:500px)]:aspect-[4/3]"
    >
      <div data-testid="gastronomy-zoom" className={`absolute inset-0 ${leve ? "" : "will-change-transform"}`}>
        {/* Camada mais alta que a moldura (6% de sobra em cima e embaixo), para o parallax nunca mostrar borda. */}
        <div data-depth className={`absolute inset-x-0 -top-[6%] h-[112%] ${leve ? "" : "will-change-transform"}`}>
          {conteudo}
        </div>
      </div>
    </div>
  );
}

// Exibido automaticamente quando o cardápio próprio for preenchido em site.ts.
function MenuPreview({ categories }: { categories: MenuCategory[] }) {
  return (
    <div className="grid gap-14 border-t border-gold/20 pt-16 md:grid-cols-2">
      {categories.map((category) => (
        <Reveal key={category.title}>
          <h3 className="font-serif text-3xl font-medium text-cream">{category.title}</h3>
          <ul className="mt-8 divide-y divide-cream/10">
            {category.items.map((menuItem) => (
              <li key={menuItem.name} className="flex items-baseline justify-between gap-6 py-5">
                <div>
                  <p className="font-medium text-cream">{menuItem.name}</p>
                  {menuItem.description && <p className="mt-1 text-base text-cream/60">{menuItem.description}</p>}
                </div>
                {menuItem.price && <p className="shrink-0 text-gold">{menuItem.price}</p>}
              </li>
            ))}
          </ul>
        </Reveal>
      ))}
    </div>
  );
}
