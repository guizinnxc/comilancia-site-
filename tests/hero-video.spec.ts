import { readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { heroVideo, images } from "../src/content/images";
import { restaurant, routeUrl } from "../src/content/site";
import { openSite, scrollToSection } from "./helpers";

/*
 * Hero "A mesa posta": vídeo vertical numa moldura, texto e ações sobre o preto, nada por cima da comida.
 */

const inViewport = (locator: Locator) =>
  locator.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return r.top >= 0 && r.left >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth;
  });

const video = (page: Page) => page.getByTestId("hero-video");

test("390×844: título, selo e “Como chegar” inteiros sem rolar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSite(page);
  await page.waitForTimeout(1200);
  expect(await inViewport(page.locator("#inicio h1"))).toBe(true);
  expect(await inViewport(page.locator("#inicio [data-testid=open-status]"))).toBe(true);
  expect(await inViewport(page.locator("#inicio").getByRole("link", { name: /Como chegar/ }))).toBe(true);
});

for (const [width, height] of [
  [1440, 900],
  [768, 1024],
] as const) {
  test(`${width}×${height}: nada por cima da comida (sem véu, degradê, vinhete, grão ou texto)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openSite(page);
    // Na moldura, só o vídeo e o pôster: nenhum botão nem outro elemento.
    const extras = await page.getByTestId("hero-frame").evaluate((frame) =>
      [...frame.querySelectorAll("*")]
        .filter((el) => !el.closest("video"))
        .filter((el) => el.getAttribute("role") !== "img" && el.getAttribute("data-testid") !== "hero-poster")
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(extras).toEqual([]);
    // No centro da moldura, o que está por cima é a própria imagem (pôster ou vídeo).
    const topo = await page.getByTestId("hero-frame").evaluate((frame) => {
      const r = frame.getBoundingClientRect();
      const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return el?.getAttribute("data-testid");
    });
    expect(["hero-poster", "hero-video"]).toContain(topo);
    await expect(page.locator("#inicio [data-hero-veil], #inicio [data-hero-overlay], #inicio .film-grain")).toHaveCount(0);
  });
}

test("vídeo: WebM antes do MP4, mudo, sem controles nativos, com pôster", async ({ page }) => {
  await openSite(page);
  const sources = await page.locator("#inicio video source").evaluateAll((els) =>
    els.map((el) => [el.getAttribute("src"), el.getAttribute("type")]),
  );
  expect(sources).toEqual([
    [heroVideo.webm, 'video/webm; codecs="av01.0.08M.08"'],
    [heroVideo.mp4, "video/mp4"],
  ]);
  await expect(video(page)).toHaveAttribute("poster", heroVideo.poster);
  await expect(video(page)).toHaveAttribute("loop", "");
  await expect(video(page)).toHaveAttribute("playsinline", "");
  // Só baixa depois do JavaScript, quando o play() é chamado.
  await expect(video(page)).toHaveAttribute("preload", "none");
  await expect(video(page)).not.toHaveAttribute("controls", /.*/);
  expect(await video(page).evaluate((el: HTMLVideoElement) => el.muted)).toBe(true);
});

test("os arquivos do vídeo não têm faixa de áudio", () => {
  // MP4: nenhuma faixa com manipulador de som ('hdlr' ... 'soun').
  const mp4 = readFileSync(`public${heroVideo.mp4}`);
  expect(mp4.includes(Buffer.from("soun"))).toBe(false);
  expect(mp4.includes(Buffer.from("vide"))).toBe(true);
  // WebM: nenhum codec de áudio do Matroska (os ids de áudio começam com "A_").
  const webm = readFileSync(`public${heroVideo.webm}`);
  for (const codec of ["A_OPUS", "A_VORBIS", "A_AAC"]) expect(webm.includes(Buffer.from(codec))).toBe(false);
  expect(webm.includes(Buffer.from("V_AV1"))).toBe(true);
});

test("pôster pré-carregado com prioridade alta", async ({ page }) => {
  await openSite(page);
  const preload = page.locator(`link[rel="preload"][as="image"][href="${heroVideo.poster}"]`);
  await expect(preload).toHaveCount(1);
  await expect(preload).toHaveAttribute("fetchpriority", "high");
  await expect(page.getByTestId("hero-poster")).toHaveAttribute("fetchpriority", "high");
});

test("Chrome baixa o WebM e toca o vídeo, com o pôster saindo", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const pedidos: string[] = [];
  page.on("request", (request) => {
    if (/\.(webm|mp4)$/.test(new URL(request.url()).pathname)) pedidos.push(new URL(request.url()).pathname);
  });
  await openSite(page);
  await expect.poll(() => video(page).evaluate((el: HTMLVideoElement) => !el.paused && el.currentTime > 0)).toBe(true);
  expect(pedidos).toEqual([heroVideo.webm]);
  await expect(page.getByTestId("hero-poster")).toHaveCSS("opacity", "0");
});

test("economia de dados ligada: o vídeo não é baixado e fica o pôster", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "connection", { configurable: true, get: () => ({ saveData: true }) });
  });
  const pedidos: string[] = [];
  page.on("request", (request) => {
    if (/\.(webm|mp4)$/.test(new URL(request.url()).pathname)) pedidos.push(request.url());
  });
  await openSite(page);
  await page.waitForTimeout(2000);
  expect(pedidos).toEqual([]);
  expect(await video(page).evaluate((el: HTMLVideoElement) => el.paused)).toBe(true);
  await expect(page.getByTestId("hero-poster")).toHaveCSS("opacity", "1");
});

test("sem JavaScript o vídeo não é baixado", async ({ browser }) => {
  const contexto = await browser.newContext({ javaScriptEnabled: false });
  const pagina = await contexto.newPage();
  const pedidos: string[] = [];
  pagina.on("request", (request) => {
    if (/\.(webm|mp4)$/.test(new URL(request.url()).pathname)) pedidos.push(request.url());
  });
  await pagina.goto("/");
  await expect(pagina.getByTestId("hero-poster")).toBeVisible();
  await pagina.waitForTimeout(1000);
  expect(pedidos).toEqual([]);
  await contexto.close();
});

test("links de rota e do cardápio vêm de site.ts e abrem em nova aba", async ({ page }) => {
  await openSite(page);
  const rota = page.locator("#inicio").getByRole("link", { name: /Como chegar/ });
  const cardapio = page.locator("#inicio").getByRole("link", { name: /Cardápio japonês/ });
  await expect(rota).toHaveAttribute("href", routeUrl);
  await expect(cardapio).toHaveAttribute("href", restaurant.menuUrl);
  for (const link of [rota, cardapio]) await expect(link).toHaveAttribute("target", "_blank");
  await expect(page.getByTestId("hero-address")).toHaveText(restaurant.address.full);
  await expect(page.locator("#inicio")).toContainText(restaurant.heroSubtitle);
});

for (const width of [360, 390, 430]) test(`celular de ${width}px: as duas ações no pé da tela, lado a lado, compactas e com 44 px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  await openSite(page);
  const [rota, cardapio] = await Promise.all(
    ["Como chegar", "Cardápio japonês"].map((name) =>
      page.locator("#inicio").getByRole("link", { name: new RegExp(name) }).boundingBox(),
    ),
  );
  for (const caixa of [rota, cardapio]) {
    expect(caixa!.height).toBeGreaterThanOrEqual(44);
    expect(caixa!.width).toBeLessThan(200);
  }
  expect(cardapio!.x).toBeGreaterThanOrEqual(rota!.x + rota!.width + 15);
  expect(Math.abs(rota!.y + rota!.height / 2 - cardapio!.y - cardapio!.height / 2)).toBeLessThanOrEqual(1);
});

test("um botão dourado por tela: o WhatsApp flutuante some com o Hero à vista e volta depois", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openSite(page);
  await page.waitForTimeout(800);
  await expect(page.getByTestId("floating-whatsapp")).toHaveCount(0);
  await scrollToSection(page, "gastronomia");
  await expect(page.getByTestId("floating-whatsapp")).toBeVisible();
  await scrollToSection(page, "inicio");
  await expect(page.getByTestId("floating-whatsapp")).toHaveCount(0);
});

test("o vídeo toca sozinho ao abrir o site, sem botão de pausar, e de novo ao recarregar", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openSite(page);
  await expect.poll(() => video(page).evaluate((el: HTMLVideoElement) => !el.paused && el.currentTime > 0)).toBe(true);
  await expect(page.locator("#inicio button")).toHaveCount(0);
  await expect(page.getByTestId("hero-poster")).toHaveCSS("opacity", "0");

  await page.reload();
  await expect.poll(() => video(page).evaluate((el: HTMLVideoElement) => !el.paused && el.currentTime > 0)).toBe(true);
  await expect(page.locator("#inicio button")).toHaveCount(0);
});

test.describe("segundo prato e luz de mesa", () => {
  for (const [width, height] of [
    [1440, 900],
    [1280, 800],
    [1280, 720],
    [1920, 1080],
  ] as const) {
    test(`${width}×${height}: o segundo prato aparece ao lado do vídeo, sem encostar na comida nem no texto`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openSite(page);
      await page.waitForTimeout(1200);
      const prato = page.getByTestId("hero-second-dish");
      await expect(prato).toBeVisible();
      const img = prato.locator("img");
      await expect(img).toHaveAttribute("src", images.japanese.src);
      await expect(img).toHaveAttribute("alt", images.japanese.alt);
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      const caixas = await page.evaluate(() => {
        const box = (el: Element) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
        };
        // O que se lê e se toca: o retângulo de cada linha de texto escrita (não a caixa vazia do parágrafo) e
        // a caixa inteira de cada botão e do selo.
        const textos: { left: number; right: number; top: number; bottom: number }[] = [];
        const andar = document.createTreeWalker(document.querySelector("[data-hero-copy]")!, NodeFilter.SHOW_TEXT);
        while (andar.nextNode()) {
          const no = andar.currentNode;
          if (!no.textContent?.trim()) continue;
          const faixa = document.createRange();
          faixa.selectNodeContents(no);
          for (const r of faixa.getClientRects()) textos.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
        }
        for (const el of document.querySelectorAll("[data-hero-copy] a, [data-hero-copy] [data-testid=open-status]"))
          textos.push(box(el));
        return {
          prato: box(document.querySelector("[data-testid=hero-second-dish]")!),
          moldura: box(document.querySelector("[data-testid=hero-frame]")!),
          textos,
        };
      });
      // Com folga de 16 px em volta do segundo prato.
      const cruza = (a: typeof caixas.prato, b: typeof caixas.prato) =>
        a.left - 16 < b.right && a.right + 16 > b.left && a.top - 16 < b.bottom && a.bottom + 16 > b.top;
      // Nada por cima da comida: o segundo prato termina antes da moldura começar.
      expect(caixas.prato.right).toBeLessThanOrEqual(caixas.moldura.left - 16);
      // Nem por cima do texto, do selo, do endereço ou dos botões.
      expect(caixas.textos.filter((t) => cruza(caixas.prato, t))).toEqual([]);
      // Inteiro na tela.
      expect(caixas.prato.left).toBeGreaterThanOrEqual(0);
      expect(caixas.prato.bottom).toBeLessThanOrEqual(height);
    });
  }

  for (const [width, height] of [
    [1024, 768],
    [390, 844],
  ] as const) {
    test(`${width}×${height}: sem espaço, o segundo prato não aparece e a foto nem é baixada`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openSite(page);
      await page.waitForTimeout(1200);
      await expect(page.getByTestId("hero-second-dish")).toBeHidden();
      // Foto com carregamento preguiçoso dentro de um bloco oculto: o navegador não a carrega.
      expect(await page.getByTestId("hero-second-dish").locator("img").evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(0);
    });
  }

  test("a luz de mesa fica atrás do vídeo, não por cima, e não cria rolagem lateral", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openSite(page);
    const luz = page.getByTestId("hero-glow");
    await expect(luz).toBeAttached();
    await expect(luz).toHaveCSS("pointer-events", "none");
    await expect(luz).toHaveCSS("z-index", "-10");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(luz).toBeHidden();
  });
});

test.describe("movimento reduzido", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("o vídeo toca do mesmo jeito (decisão do restaurante), sem botão", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openSite(page);
    await expect.poll(() => video(page).evaluate((el: HTMLVideoElement) => !el.paused && el.currentTime > 0)).toBe(true);
    await expect(page.getByTestId("hero-poster")).toHaveCSS("opacity", "0");
    await expect(page.locator("#inicio button")).toHaveCount(0);
  });

  test("a moldura entra só com opacidade: nenhum clip-path animado", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForSelector("#inicio h1");
    for (const espera of [0, 150, 300]) {
      await page.waitForTimeout(espera);
      await expect(page.getByTestId("hero-frame")).toHaveCSS("clip-path", "none");
    }
    const nome = await page
      .getByTestId("hero-frame")
      .evaluate((el) => (el.getAnimations()[0] as CSSAnimation | undefined)?.animationName);
    expect(nome).toBe("hero-fade");
  });
});

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ] as const) {
    test(`${width}×${height}: o Hero aparece completo, com o pôster`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const hero = page.locator("#inicio");
      await expect(hero.locator("h1")).toHaveText(restaurant.tagline);
      await expect(hero.getByText(`Desde ${restaurant.foundedYear}`)).toBeVisible();
      await expect(hero.getByText(restaurant.heroSubtitle)).toBeVisible();
      await expect(hero.getByTestId("open-status")).toBeVisible();
      // No celular em pé o endereço fica só na Localização.
      await expect(hero.getByTestId("hero-address")).toBeVisible({ visible: width >= 768 });
      await expect(hero.getByRole("link", { name: /Como chegar/ })).toBeVisible();
      await expect(hero.getByRole("link", { name: /Cardápio japonês/ })).toBeVisible();
      const poster = page.getByTestId("hero-poster");
      await expect(poster).toBeVisible();
      expect(await poster.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
      // Sem JavaScript não há nenhum botão no Hero, e o selo não afirma "aberto" nem "fechado".
      await expect(hero.locator("button")).toHaveCount(0);
      await expect(hero.getByTestId("open-status")).not.toHaveAttribute("data-open", /.*/);
    });
  }
});
