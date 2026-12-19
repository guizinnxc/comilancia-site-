import { navigation, restaurant } from "../content/site";
import { FacebookIcon, InstagramIcon, PhoneIcon, WhatsAppIcon } from "./Icons";
import { Logo } from "./ui";

// Ícone claro que passa ao dourado da marca com hover ou foco por teclado.
const contactLink =
  "flex h-11 w-11 items-center justify-center text-cream transition-colors duration-300 hover:text-gold focus-visible:text-gold";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer data-local="rodape" className="border-t border-gold/15 bg-ink text-cream/70">
      <div className="mx-auto grid max-w-7xl gap-14 px-6 py-20 md:grid-cols-2 md:px-10 lg:grid-cols-12 lg:px-12">
        <div className="lg:col-span-4">
          <Logo />
          <p className="mt-8 max-w-xs font-serif italic text-2xl leading-snug text-gold">{restaurant.tagline}</p>
        </div>

        <nav aria-label="Rodapé" className="lg:col-span-2">
          <p className="text-[14px] font-medium uppercase tracking-eyebrow text-gold">Navegação</p>
          {/* Cada link tem 44 px de altura (área de toque); o mt-3 compensa o respiro interno do primeiro. */}
          <ul className="mt-3 text-sm">
            {navigation.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="inline-flex min-h-11 min-w-11 items-center transition-colors hover:text-gold">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-3 text-base leading-relaxed lg:col-span-3">
          <p className="text-[14px] font-medium uppercase tracking-eyebrow text-gold">Localização</p>
          <p className="mt-6">{restaurant.address.full}</p>
          <p className="pt-2 text-[14px] font-medium uppercase tracking-eyebrow text-gold">Funcionamento</p>
          <p>
            {restaurant.hours.label}, das {restaurant.hours.range}
          </p>
        </div>

        <div className="lg:col-span-3">
          <p className="text-[14px] font-medium uppercase tracking-eyebrow text-gold">Contato</p>
          {/* Canais de contato em ícones: área de toque de 44 px, ícones de 24 px, sem caixas decorativas. */}
          <ul className="-ml-3 mt-6 flex flex-wrap items-center gap-1">
            <li>
              <a href={restaurant.phoneHref} aria-label="Ligar para a Comilância" className={contactLink}>
                <PhoneIcon width={24} height={24} />
              </a>
            </li>
            <li>
              <a
                href={restaurant.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Falar pelo WhatsApp"
                className={contactLink}
              >
                <WhatsAppIcon width={24} height={24} />
              </a>
            </li>
            <li>
              <a
                href={restaurant.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram da Comilância"
                className={contactLink}
              >
                <InstagramIcon width={24} height={24} />
              </a>
            </li>
            <li>
              <a
                href={restaurant.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook da Comilância"
                className={contactLink}
              >
                <FacebookIcon width={22} height={22} />
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/*
       * No iPhone, o fim da página fica acima da área do gesto.
       * O WhatsApp flutuante do desktop some enquanto esta faixa está à vista (id observado por ele).
       */}
      <div id="rodape-final" className="border-t border-cream/10 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-6 text-[14px] md:flex-row md:items-center md:justify-between md:px-10 lg:px-12">
          {/* O ano do HTML pré-renderizado é o do build; no navegador vale o ano atual, sem acusar diferença. */}
          <p suppressHydrationWarning>
            © {year} {restaurant.name}. Todos os direitos reservados.
          </p>
          {/* Área de toque de 44 px; no desktop, a margem negativa mantém a faixa com a altura de antes. */}
          <div className="flex flex-col items-start md:-my-3.5 md:flex-row md:gap-8">
            <a
              href="/privacidade"
              className="inline-flex min-h-11 items-center uppercase tracking-eyebrow transition-colors hover:text-gold max-sm:tracking-[0.12em]"
            >
              Política de privacidade
            </a>
            <a
              href="#inicio"
              className="inline-flex min-h-11 items-center uppercase tracking-eyebrow transition-colors hover:text-gold max-sm:tracking-[0.12em]"
            >
              Voltar ao topo
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
