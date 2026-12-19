import { useEffect } from "react";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import { Footer } from "./components/Footer";
import { Gallery } from "./components/Gallery";
import { Gastronomy } from "./components/Gastronomy";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Location } from "./components/Location";
import { Marquee } from "./components/Marquee";
import { Reviews } from "./components/Reviews";
import { Story } from "./components/Story";
import { markLayoutMeasured } from "./lib/motion";

export default function App() {
  // Os efeitos da página são criados nos componentes filhos, que montam antes deste: aqui todos já mediram as
  // posições, e a altura da página vira a referência para saber se o carregamento mudou alguma coisa.
  useEffect(() => markLayoutMeasured(), []);

  // O site é montado depois que o navegador tenta ir à âncora do endereço, então um link direto é resolvido aqui.
  // As fontes da web mudam a altura das seções acima do destino, por isso o ajuste é refeito quando elas chegam.
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;

    const alignTarget = () => target.scrollIntoView({ behavior: "instant" });
    alignTarget();
    void document.fonts.ready.then(alignTarget);
  }, []);

  return (
    <>
      <Header />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <Hero />
        <Marquee />
        <Story />
        <Gastronomy />
        <Gallery />
        <Reviews />
        <Location />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
