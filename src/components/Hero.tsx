import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { restaurant, routeUrl } from "../content/site";
import { heroVideo, images } from "../content/images";
import { srcSetFor } from "../content/imageSizes";
import { OpenStatusBadge } from "./OpenStatusBadge";
import { Button } from "./ui";

/*
 * Hero "A mesa posta". A partir de 768 px (e no celular deitado), a comida em cor real dentro de uma moldura de canto
 * reto, com o texto e as ações sobre o preto, ao lado: nada por cima da comida. No celular em pé, o vídeo ocupa a tela
 * inteira, escurecido, com o texto no alto e as ações no pé (.hero-grid em index.css).
 *
 * Entrada em CSS (index.css, bloco "Hero"), vista ao abrir a página. O HTML nasce visível; é a animação (fill-mode
 * both) que esconde para revelar. Com movimento reduzido, mesmas durações, só opacidade, sem transform nem clip-path.
 *   moldura do vídeo ...... 0ms, 700ms, revela de baixo para cima (clip-path)
 *   título, linha 1 ....... 0ms, 580ms por letra, sobe da máscara da esquerda para a direita, 22ms entre letras (lead)
 *   título, linha 2 ..... 120ms, igual
 *   "Desde 1991" ........ 200ms, 500ms, fade + 10px
 *   subtítulo ........... 290ms, 500ms, fade + 8px
 *   selo ................ 360ms, 500ms, fade + 8px
 *   endereço ............ 410ms, 500ms, fade + 8px
 *   botões .............. 470ms, 500ms, fade + 8px; o dourado se abre do centro em 600ms  → fim em ~1,07s
 *
 * Saída: ao rolar, o conteúdo do Hero fica parado e a página sobe por cima dele, como uma folha (hero-track, em index.css).
 *   segundo prato (xl) .. 150ms, 700ms, revela de baixo para cima, logo atrás da moldura
 *
 * Vídeo: o pôster aparece primeiro (pré-carregado com prioridade alta no index.html). O vídeo toca sozinho, sem som e
 * em loop, com o Hero à vista; quando tem quadros, o pôster sai em 300ms de opacidade. Só começa a baixar depois do
 * JavaScript (preload="none"), para não disputar a rede com o código e as fontes; com a economia de dados do aparelho
 * ligada, nem baixa, e fica o pôster. Não há botão de pausar: o vídeo roda o tempo todo, também com movimento reduzido
 * (decisão do restaurante). Fora da tela ele para, só para poupar bateria. Sem JavaScript, o Hero aparece inteiro com o pôster.
 */

type Enter = "line" | "rise" | "fade" | "reveal";

/* Props de entrada: classe da animação, atraso, distância e a marca que a mantém com movimento reduzido. */
function enter(kind: Enter, delay: number, distance?: number) {
  const style = { "--enter-delay": `${delay}ms` } as CSSProperties & Record<string, string>;
  if (distance !== undefined) style["--enter-distance"] = `${distance}px`;
  return { className: `hero-enter-${kind}`, style, "data-motion-keep": "" };
}

const LINE_DELAYS = [0, 120];
// Intervalo entre as letras: a última da primeira linha começa a subir em ~0,3s.
const LETTER_GAP = 22;

/*
 * Uma linha do título: cada palavra é uma máscara, e as letras sobem de dentro dela da esquerda para a direita. A quebra
 * de linha continua só entre palavras. A primeira letra marca o tempo da linha (data-mask-line).
 */
function TitleLine({ text, start }: { text: string; start: number }) {
  let position = 0;
  return (
    <span data-mask className="block">
      {text.split(" ").map((word, index) => (
        <Fragment key={index}>
          {index > 0 && " "}
          <span className="-mx-[0.08em] -mb-[0.14em] inline-block overflow-hidden whitespace-nowrap px-[0.08em] pb-[0.14em] align-top">
            {[...word].map((letter, i) => {
              const first = position === 0;
              const letterEnter = enter("line", start + position++ * LETTER_GAP);
              return (
                <span
                  key={i}
                  {...letterEnter}
                  {...(first ? { "data-mask-line": "" } : {})}
                  className={`inline-block ${letterEnter.className}`}
                >
                  {letter}
                </span>
              );
            })}
          </span>
        </Fragment>
      ))}
    </span>
  );
}

export function Hero() {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // O vídeo já mostrou quadros: o pôster sai.
  const [playing, setPlaying] = useState(false);
  // Hero à vista. Fora da tela o vídeo para (bateria) e volta a tocar quando o Hero reaparece.
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    // A seção, e não a moldura: a moldura fica presa atrás da página depois de coberta, e o vídeo tocaria à toa.
    const hero = frameRef.current?.closest("section");
    if (!hero) return;
    if (typeof IntersectionObserver === "undefined") {
      setOnScreen(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setOnScreen(entry.isIntersecting);
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  // Escolha do restaurante: o vídeo toca sempre que o Hero está à vista, sem botão e também com movimento reduzido.
  const shouldPlay = onScreen;

  const play = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    // Caminho nativo, o que o iPhone melhor aceita: sem som (propriedade e atributo, que o Safari consulta) e automático,
    // para o próprio sistema começar e retomar. Precisa valer antes de o arquivo começar a carregar.
    video.defaultMuted = true;
    video.muted = true;
    video.autoplay = true;
    // iPhone, iPad e Safari recebem o MP4 direto: os aparelhos mais novos aceitam o WebM em AV1, mas podem parar nele
    // sem passar para o próximo <source>. O src tem precedência sobre os <source>.
    if (navigator.vendor.startsWith("Apple") && !video.src) video.src = heroVideo.mp4;
    video.play().catch(() => {
      // Recusado (aba em segundo plano, modo de pouca energia): fica o pôster até a próxima tentativa.
    });
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!shouldPlay) {
      // Só o que está tocando: pausar antes da primeira vez cancelaria a reprodução automática.
      if (!video.paused) video.pause();
      return;
    }
    // Modo de economia de dados ligado no aparelho: fica o pôster, e os 2 MB do vídeo nem são baixados.
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (connection?.saveData) return;
    // Com preload="none", é o play() que começa o download; ele toca assim que houver quadros.
    play();
    // Se o navegador recusou, tenta de novo quando a página volta à vista (o link aberto pelo WhatsApp pode carregar em
    // segundo plano) e a cada toque, que libera a reprodução até no modo de pouca energia. Tocando, não faz nada.
    const retry = () => {
      if (video.paused && document.visibilityState === "visible") play();
    };
    const events = ["visibilitychange", "touchend", "click", "keydown"] as const;
    for (const name of events) document.addEventListener(name, retry, { passive: true });
    window.addEventListener("pageshow", retry);
    return () => {
      for (const name of events) document.removeEventListener(name, retry);
      window.removeEventListener("pageshow", retry);
    };
  }, [shouldPlay, play]);

  const enterFrame = enter("reveal", 0);
  const enterSecond = enter("reveal", 150);
  const enterYear = enter("rise", 200, 10);
  const enterSubtitle = enter("rise", 290, 8);
  const enterBadge = enter("rise", 360, 8);
  const enterAddress = enter("rise", 410, 8);
  const enterActions = enter("rise", 470, 8);

  return (
    <section id="inicio" data-testid="hero" data-local="hero" className="relative overflow-hidden bg-ink text-cream">
      {/*
       * Altura mínima da tela, com o cabeçalho fixo (4.5rem no celular, 5.5rem a partir de md) considerado no recuo
       * de cima. Celular em pé: vídeo na tela inteira, com o texto por cima. A partir de md: duas colunas.
       * Celular deitado: texto e vídeo lado a lado (.hero-grid, em index.css).
       */}
      <div className="hero-track">
      <div className="hero-grid mx-auto grid min-h-[100svh] max-w-7xl grid-cols-1 content-start px-6 pb-10 pt-[4.5rem] md:grid-cols-12 md:content-center md:items-center md:gap-x-10 md:px-10 md:pb-16 md:pt-[5.5rem] lg:gap-x-6 lg:px-12">
        {/*
         * "A mesa posta": a moldura do vídeo e, a partir de xl, um segundo prato (foto real) à esquerda dela, sem
         * encostar nem cobrir a comida. A moldura nunca passa da sua faixa da grade (max-w-full): no tablet em pé a
         * faixa é mais estreita que 9/16 da altura, e aí o vídeo fica um pouco mais alto que 9/16 em vez de invadir o texto. A partir de xl o container tem largura fixa (80rem), então a largura do prato é
         * 62% da moldura, limitada ao que sobra entre a moldura e o subtítulo (610px menos a moldura). Atrás das duas, uma luz dourada bem fraca sobre o preto (a partir de md).
         */}
        <div className="hero-media relative isolate -mx-6 md:order-2 md:col-span-5 md:col-start-8 md:mx-0 md:max-w-full md:justify-self-end">
          <div
            aria-hidden="true"
            data-testid="hero-glow"
            className="pointer-events-none absolute -inset-1/2 -z-10 hidden bg-[radial-gradient(closest-side,rgba(212,173,99,0.10),transparent)] md:block"
          />
          <figure
            data-testid="hero-second-dish"
            {...enterSecond}
            className={`absolute bottom-0 right-[calc(100%+1.25rem)] m-0 hidden aspect-[5/6] w-[min(62%,calc(610px-100%))] overflow-hidden border border-gold/25 bg-graphite xl:block ${enterSecond.className}`}
          >
            <img
              src={images.japanese.src}
              srcSet={srcSetFor(images.japanese.src)}
              // Só aparece a partir de xl, com no máximo ~265 px de largura.
              sizes="265px"
              alt={images.japanese.alt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </figure>
          {/* Moldura do vídeo: canto reto, fio dourado a 15%, nada por cima da comida. */}
          <div
            ref={frameRef}
            data-testid="hero-frame"
            {...enterFrame}
            className={`hero-frame relative h-[clamp(44svh,calc(100svh-31rem),52svh)] overflow-hidden border-y border-gold/15 bg-graphite md:aspect-[9/16] md:h-[min(62svh,560px)] md:max-w-full md:border lg:h-[min(78svh,760px)] ${enterFrame.className}`}
          >
            <div role="img" aria-label={heroVideo.alt} className="absolute inset-0">
              <video
                ref={videoRef}
                data-testid="hero-video"
                aria-hidden="true"
                tabIndex={-1}
                muted
                loop
                playsInline
                // O download só começa com o play(), depois do JavaScript: não disputa a rede com o código e as fontes.
                preload="none"
                poster={heroVideo.poster}
                onPlaying={() => setPlaying(true)}
                className="absolute inset-0 h-full w-full object-cover object-[50%_68%] md:object-center"
              >
                <source src={heroVideo.webm} type='video/webm; codecs="av01.0.08M.08"' />
                <source src={heroVideo.mp4} type="video/mp4" />
              </video>
              {/* Pôster por cima até o vídeo ter quadros: é o que pinta primeiro (LCP), e sai em 300ms. */}
              <img
                src={heroVideo.poster}
                alt=""
                aria-hidden="true"
                decoding="async"
                data-testid="hero-poster"
                data-motion-keep
                {...{ fetchpriority: "high" }}
                className={`hero-poster absolute inset-0 h-full w-full object-cover object-[50%_68%] md:object-center ${
                  playing ? "opacity-0" : "opacity-100"
                }`}
              />
            </div>
          </div>
        </div>

        {/* Texto: sobre o preto, à esquerda; no celular em pé, centralizado sobre o vídeo. */}
        <div data-hero-copy className="hero-copy pt-6 md:order-1 md:col-span-7 md:pt-0 lg:col-span-6">
          <p {...enterYear} className={`font-serif text-2xl italic text-champagne md:text-3xl ${enterYear.className}`}>
            Desde {restaurant.foundedYear}
          </p>

          {/* Título por máscara, letra por letra (TitleLine). O aria-label entrega a frase inteira à leitura de tela. */}
          <h1 aria-label={restaurant.tagline} className="mt-2 font-serif text-[clamp(2.6rem,min(7.5svh,12.4vw),3.2rem)] font-medium leading-[0.98] md:mt-3 md:text-[min(3.4rem,6.4vw)] lg:text-[min(5rem,5.6vw,11svh)]">
            {restaurant.taglineLines.map((line, index) => (
              <span key={index} aria-hidden="true">
                {index > 0 && " "}
                <TitleLine text={line} start={LINE_DELAYS[index] ?? index * 120} />
              </span>
            ))}
          </h1>

          <p
            {...enterSubtitle}
            className={`mt-3 max-w-3xl text-base leading-relaxed text-cream/90 md:mt-5 md:text-lg ${enterSubtitle.className}`}
          >
            {restaurant.heroSubtitle}
          </p>

          <div {...enterBadge} className={`hero-badge mt-4 md:mt-7 ${enterBadge.className}`}>
            <OpenStatusBadge />
          </div>

          <p
            data-testid="hero-address"
            {...enterAddress}
            className={`hero-address mt-2 text-base leading-snug text-cream/85 md:mt-3 ${enterAddress.className}`}
          >
            {restaurant.address.full}
          </p>

          <div
            {...enterActions}
            className={`hero-actions mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap md:mt-8 ${enterActions.className}`}
          >
            <Button href={routeUrl} external showArrow variant="gold" className="hero-enter-open w-full justify-center sm:w-auto">
              Como chegar
            </Button>
            <Button href={restaurant.menuUrl} external variant="outline" className="w-full justify-center sm:w-auto">
              Cardápio japonês
            </Button>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}

