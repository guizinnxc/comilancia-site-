import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { navigation, restaurant } from "../content/site";
import { headerOffset } from "../lib/headerOffset";
import { GSAP_EASE, gsap, useGSAP } from "../lib/motion";
import { usePresence } from "../lib/usePresence";
import { trapTab } from "../lib/trapTab";
import { useMediaQuery } from "../lib/useMediaQuery";
import { useMotionLevel } from "../lib/useMotionLevel";
import { CloseIcon, InstagramIcon, MenuIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./Icons";
import { Logo } from "./ui";

// Mesmo ponto de quebra xl do Tailwind: daqui para cima, a navegação fica no cabeçalho e o painel some.
const DESKTOP_QUERY = "(min-width: 1280px)";
// Tempo máximo de espera pelo fim da rolagem iniciada por um clique (ms).
const CLICK_RELEASE_MS = 3000;
// Largura base do fio da seção ativa (a mesma de .nav-indicator no CSS): o fio chega à largura do link por scaleX.
const INDICATOR_BASE = 100;

const SECTION_IDS = navigation.map((item) => item.href.slice(1));
const FIRST_SECTION = SECTION_IDS[0] ?? "inicio";
const LAST_SECTION = SECTION_IDS[SECTION_IDS.length - 1] ?? FIRST_SECTION;

/*
 * Cabeçalho que acompanha a rolagem, sem listener de rolagem: tudo vem de IntersectionObserver, que só avisa quando
 * algo cruza uma linha, e o visual é CSS (index.css, bloco "Cabeçalho").
 *
 * - Sentinela do topo (80px): quando sai da tela, o cabeçalho ganha data-scrolled. O fundo escurece, a marca vai a
 *   75% por transform e a sombra (pseudo-elemento) aparece. A altura do cabeçalho não muda.
 * - Faixa de 1px na altura onde as seções pousam ao pular pelo menu (scroll-padding-top): a seção que está nela é a
 *   ativa (aria-current) e dá o tom do cabeçalho (data-tone="light" sobre as seções champagne).
 * - Sentinela do fim da página: no fim da rolagem, a última seção vira a ativa, mesmo que não chegue à faixa.
 * - O fio da seção ativa é um elemento só, que anda por translateX + scaleX. Acima da primeira seção não há fio.
 */
export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState(FIRST_SECTION);
  const { level } = useMotionLevel();
  const reduce = level === "reduced";
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const headerRef = useRef<HTMLElement>(null);
  const topSentinelRef = useRef<HTMLDivElement>(null);
  const endSentinelRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);
  // Enquanto a rolagem de um clique não termina, o destaque fica no item clicado.
  const clickedRef = useRef<string | null>(null);
  const releaseTimerRef = useRef<number | undefined>(undefined);
  // Última leitura dos observadores, para recalcular a seção ativa quando o clique é liberado.
  const readingRef = useRef<{ band: string | null; atBottom: boolean }>({ band: null, atBottom: false });

  const applyReading = () => {
    const { band, atBottom } = readingRef.current;
    const next = atBottom ? LAST_SECTION : band;
    if (!next) return;
    const clicked = clickedRef.current;
    if (clicked) {
      // A rolagem do clique terminou quando a seção clicada chega à faixa (ou a página chega ao fim).
      if (next !== clicked) return;
      clickedRef.current = null;
      window.clearTimeout(releaseTimerRef.current);
    }
    setActive(next);
  };

  // Saiu do topo: data-scrolled no cabeçalho, sem re-render.
  useEffect(() => {
    const header = headerRef.current;
    const sentinel = topSentinelRef.current;
    if (!header || !sentinel) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) header.dataset.scrolled = String(!entry.isIntersecting);
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Seção ativa e tom do cabeçalho pela faixa de 1px; fim da página pela sentinela de baixo.
  useEffect(() => {
    const header = headerRef.current;
    const end = endSentinelRef.current;
    if (!header || !end) return;

    let band: IntersectionObserver | null = null;
    const blocks = () => Array.from(document.querySelectorAll<HTMLElement>("#conteudo > *, footer"));

    const build = () => {
      band?.disconnect();
      // 1px abaixo da linha de pouso: duas seções que se encostam bem nela não disputam a faixa.
      const line = Math.round(headerOffset()) + 1;
      band = new IntersectionObserver(
        (entries) => {
          // Só conta quem ocupa a faixa de fato: uma seção que apenas encosta nela pela borda (altura 0) fica de fora.
          const inside = entries.filter((entry) => entry.isIntersecting && entry.intersectionRect.height > 0);
          inside.sort((a, b) => b.intersectionRect.height - a.intersectionRect.height);
          const current = inside[0]?.target as HTMLElement | undefined;
          if (!current) return;
          header.dataset.tone = current.dataset.headerTone === "light" ? "light" : "dark";
          if (SECTION_IDS.includes(current.id)) {
            readingRef.current.band = current.id;
            applyReading();
          }
        },
        { rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 1)}px 0px` },
      );
      blocks().forEach((block) => band?.observe(block));
    };

    const bottom = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      readingRef.current.atBottom = entry.isIntersecting;
      applyReading();
    });
    bottom.observe(end);

    // A faixa é medida em px a partir da altura da tela: refeita quando a janela muda de tamanho (não a cada quadro).
    build();
    window.addEventListener("resize", build);
    return () => {
      band?.disconnect();
      bottom.disconnect();
      window.removeEventListener("resize", build);
      window.clearTimeout(releaseTimerRef.current);
    };
    // applyReading só lê refs e o setState estável.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /*
   * Fio da seção ativa: vai até o link ativo por transform (250ms, --ease-in-out). Quando aparece (saindo do Hero) ele
   * já nasce no lugar, sem deslizar a partir do zero. Recalculado quando as fontes chegam e quando a janela muda.
   */
  const indicatorShownRef = useRef(false);
  useLayoutEffect(() => {
    const indicator = indicatorRef.current;
    const nav = navRef.current;
    if (!indicator || !nav) return;

    const place = () => {
      const link = nav.querySelector<HTMLAnchorElement>(`a[href="#${active}"]`);
      if (!link || active === FIRST_SECTION || !isDesktop) {
        indicator.style.opacity = "0";
        indicatorShownRef.current = false;
        return;
      }
      const transform = `translateX(${link.offsetLeft}px) scaleX(${link.offsetWidth / INDICATOR_BASE})`;
      if (!indicatorShownRef.current) {
        indicator.style.transition = "none";
        indicator.style.transform = transform;
        void indicator.offsetWidth;
        indicator.style.transition = "";
      } else {
        indicator.style.transform = transform;
      }
      indicator.style.opacity = "1";
      indicatorShownRef.current = true;
    };

    place();
    const replace = () => {
      indicatorShownRef.current = false;
      place();
    };
    document.fonts?.ready.then(replace);
    window.addEventListener("resize", replace);
    return () => window.removeEventListener("resize", replace);
  }, [active, isDesktop]);

  // Ao girar a tela ou ampliar a janela, o painel some: sem fechar o menu, a rolagem da página ficaria travada.
  useEffect(() => {
    if (isDesktop) setMenuOpen(false);
  }, [isDesktop]);

  // Trava a rolagem do fundo, fecha com Esc e mantém o foco dentro do painel enquanto o menu estiver aberto.
  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Outros elementos fixos podem se esconder enquanto o menu estiver aberto.
    document.documentElement.dataset.menuOpen = "true";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (!toggleRef.current || !panelRef.current) return;
      trapTab(event, [toggleRef.current, ...panelRef.current.querySelectorAll<HTMLElement>("a[href], button")]);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      delete document.documentElement.dataset.menuOpen;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  // Ao abrir, o foco vai para o primeiro link do painel; ao fechar, volta ao botão do menu.
  useEffect(() => {
    if (menuOpen) {
      panelRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    } else if (wasOpenRef.current) {
      toggleRef.current?.focus();
    }
    wasOpenRef.current = menuOpen;
  }, [menuOpen]);

  /*
   * Painel do menu do celular: entra e sai em fade (GSAP), e fica montado até o fade de saída terminar. Ao abrir, os
   * links sobem um depois do outro e os contatos aparecem por último; com movimento reduzido, tudo só em fade curto.
   */
  const { mounted: panelMounted } = usePresence(menuOpen, panelRef, {
    hidden: { opacity: 0 },
    shown: { opacity: 1 },
    duration: reduce ? 0.4 : 0.5,
    ease: GSAP_EASE,
  });
  useGSAP(
    () => {
      const panel = panelRef.current;
      if (!panel || !menuOpen) return;
      const items = panel.querySelectorAll("[data-menu-item]");
      const extra = panel.querySelector("[data-menu-extra]");
      if (reduce) {
        gsap.fromTo([...items, extra], { opacity: 0 }, { opacity: 1, duration: 0.4, ease: GSAP_EASE });
        return;
      }
      gsap.fromTo(
        items,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.7, delay: 0.12, stagger: 0.06, ease: GSAP_EASE },
      );
      if (extra) gsap.fromTo(extra, { opacity: 0 }, { opacity: 1, duration: 0.8, delay: 0.5, ease: "power1.out" });
    },
    { dependencies: [menuOpen, panelMounted, reduce] },
  );

  const closeMenu = () => setMenuOpen(false);

  const selectSection = (id: string) => {
    clickedRef.current = id;
    setActive(id);
    window.clearTimeout(releaseTimerRef.current);
    releaseTimerRef.current = window.setTimeout(() => {
      clickedRef.current = null;
      applyReading();
    }, CLICK_RELEASE_MS);
  };

  return (
    <>
      {/* Sentinelas: o topo (80px de rolagem) e o fim da página. Posicionadas no html, fora do fluxo. */}
      <div
        ref={topSentinelRef}
        aria-hidden="true"
        data-testid="header-sentinel"
        className="pointer-events-none absolute left-0 top-0 h-20 w-px"
      />
      <div ref={endSentinelRef} aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-1 w-px" />

      <header
        ref={headerRef}
        data-motion-keep
        data-scrolled="false"
        data-tone="dark"
        data-menu-open={menuOpen ? "true" : "false"}
        data-testid="site-header"
        className="site-header fixed inset-x-0 top-0 z-50 py-3 pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
      >
        {/* Fundo sólido após a rolagem (preto, ou champagne sobre as seções claras); no topo, só um degradê discreto. */}
        <div aria-hidden="true" data-motion-keep className="site-header-bg absolute inset-0 -z-10" />
        <div
          aria-hidden="true"
          data-motion-keep
          className="site-header-fade absolute inset-0 -z-10 bg-gradient-to-b from-ink/70 to-transparent"
        />

        {/* Barra de progresso de leitura: presa à rolagem da página (CSS), também com movimento reduzido. */}
        <div
          aria-hidden="true"
          data-motion-keep
          data-testid="scroll-progress"
          className="scroll-progress absolute inset-x-0 top-0 h-0.5"
        />

        {/* Altura fixa da faixa (a da marca cheia): a marca diminui dentro dela e o cabeçalho nunca muda de altura. */}
        <div className="relative mx-auto flex h-12 max-w-7xl items-center justify-between gap-6 px-6 md:h-16 md:px-10 lg:px-12">
          <Logo
            variant="header"
            onClick={() => {
              selectSection("inicio");
              closeMenu();
            }}
          />

          <nav ref={navRef} aria-label="Principal" className="relative hidden items-center gap-5 xl:flex">
            {navigation.map((item) => {
              const id = item.href.slice(1);
              const isActive = active === id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => selectSection(id)}
                  aria-current={isActive ? "true" : undefined}
                  data-motion-keep
                  className="nav-link py-2 text-[12px] font-medium uppercase tracking-[0.14em]"
                >
                  {item.label}
                </a>
              );
            })}
            <span
              ref={indicatorRef}
              aria-hidden="true"
              data-testid="nav-indicator"
              className="nav-indicator pointer-events-none absolute -bottom-0.5 left-0 h-px opacity-0"
            />
          </nav>

          <div className="flex items-center gap-3">
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="menu-mobile"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              data-motion-keep
              className="menu-toggle flex h-11 w-11 items-center justify-center xl:hidden"
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>

      {panelMounted && (
          <div
            id="menu-mobile"
            data-local="menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navegação"
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-ink pb-10 pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))] pt-32 text-cream xl:hidden"
          >
            <nav aria-label="Menu mobile">
              <ul>
                {navigation.map((item) => {
                  const id = item.href.slice(1);
                  const isActive = active === id;
                  return (
                    <li key={item.href} data-menu-item className="border-b border-gold/15">
                      <a
                        href={item.href}
                        onClick={() => {
                          selectSection(id);
                          closeMenu();
                        }}
                        aria-current={isActive ? "true" : undefined}
                        className={`flex items-baseline gap-5 py-4 transition-colors duration-500 hover:text-gold ${
                          isActive ? "text-gold" : ""
                        }`}
                      >
                        <span className="font-serif text-4xl">{item.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div data-menu-extra className="mt-auto space-y-6 pt-12">
              <a
                href={restaurant.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center bg-gold px-6 py-4 text-[14px] font-medium uppercase tracking-[0.2em] text-ink transition-colors duration-500 hover:bg-champagne"
              >
                Fale conosco
              </a>

              <ul className="space-y-4 text-sm text-cream/80">
                <li>
                  <a href={restaurant.phoneHref} className="flex items-center gap-3">
                    <PhoneIcon className="text-gold" /> {restaurant.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a href={restaurant.whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3">
                    <WhatsAppIcon className="text-gold" /> WhatsApp
                  </a>
                </li>
                <li>
                  <a href={restaurant.instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3">
                    <InstagramIcon className="text-gold" /> {restaurant.instagramHandle}
                  </a>
                </li>
                <li className="flex items-start gap-3 text-cream/60">
                  <PinIcon className="mt-0.5 shrink-0 text-gold" /> {restaurant.address.full}
                </li>
              </ul>
            </div>
          </div>
      )}
    </>
  );
}
