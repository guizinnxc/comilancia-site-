import { expect, test, type Page } from "@playwright/test";
import { restaurant } from "../src/content/site";
import { openSite, scrollToSection } from "./helpers";

/* Movimentos do Hero e dos cartões: letras, folha que sobe por cima e cartas que se abrem. */

const rolar = (page: Page, y: number) =>
  page.evaluate(
    (y) => new Promise<void>((ok) => { window.scrollTo({ top: y, behavior: "instant" }); requestAnimationFrame(() => requestAnimationFrame(() => ok())); }),
    y,
  );
const topo = (page: Page, seletor: string) => page.locator(seletor).first().evaluate((el) => el.getBoundingClientRect().top);

test("título letra por letra, com a frase inteira para a leitura de tela", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openSite(page);
  const h1 = page.getByRole("heading", { level: 1, name: restaurant.tagline, exact: true });
  await expect(h1).toHaveText(restaurant.tagline);
  const atrasos = await h1.evaluate((el) =>
    [...el.querySelectorAll("[data-mask]")].map((linha) =>
      [...linha.querySelectorAll(".hero-enter-line")].map((l) => Number(l.getAnimations()[0]!.effect!.getTiming().delay)),
    ),
  );
  expect(atrasos.flat()).toHaveLength(restaurant.tagline.replace(/ /g, "").length);
  for (const linha of atrasos) expect(linha).toEqual([...linha].sort((a, b) => a - b));
  // Tudo termina em até 1,1 s, inclusive o botão que se abre.
  const fim = await page.evaluate(() =>
    Math.max(...[...document.querySelectorAll("#inicio .hero-enter-line, #inicio .hero-enter-open")].map((el) => {
      const t = el.getAnimations({ subtree: true }).find((a) => (a as CSSAnimation).animationName?.startsWith("hero-"))!.effect!.getTiming();
      return Number(t.delay) + Number(t.duration);
    })),
  );
  expect(fim).toBeLessThanOrEqual(1100);
});

test("o botão que se abre é clicável por inteiro desde o começo, e só o fundo dourado é recortado", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openSite(page);
  const estado = await page.locator("#inicio .hero-enter-open").evaluate((el) => {
    // Congela a entrada antes de o fundo começar a se abrir.
    for (const a of el.getAnimations({ subtree: true })) { a.pause(); a.currentTime = 0; }
    const r = el.getBoundingClientRect();
    const pontos = [r.left + 4, r.left + r.width / 2, r.right - 4].map((x) => el.contains(document.elementFromPoint(x, r.top + r.height / 2)));
    return { pontos, link: getComputedStyle(el).clipPath, fundo: getComputedStyle(el, "::before").clipPath };
  });
  expect(estado.pontos).toEqual([true, true, true]);
  expect(estado.link).toBe("none");
  expect(estado.fundo).toContain("50%");
});

for (const [nome, viewport] of [
  ["celular", { width: 390, height: 844 }],
  ["desktop", { width: 1440, height: 900 }],
] as const) {
  test(`${nome}: o Hero fica parado e a página sobe por cima, sem mudar de altura`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openSite(page);
    const antes = { titulo: await topo(page, "#inicio h1"), seguinte: await topo(page, "[data-testid=marquee]") };
    for (const y of [150, 400, 600]) {
      await rolar(page, y);
      expect(Math.abs((await topo(page, "#inicio h1")) - antes.titulo)).toBeLessThanOrEqual(1);
      expect(Math.abs((await topo(page, "[data-testid=marquee]")) - (antes.seguinte - y))).toBeLessThanOrEqual(1);
    }
    // Coberto: o que se vê no lugar do título já é a seção seguinte.
    await rolar(page, viewport.height);
    const porCima = await page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest("section")?.id);
    expect(porCima).not.toBe("inicio");
    // Fora da tela, o vídeo para de gastar bateria.
    await scrollToSection(page, "galeria");
    await expect.poll(() => page.getByTestId("hero-video").evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });
}

test("pelo teclado, o botão em foco nunca fica escondido atrás da folha", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openSite(page);
  await rolar(page, 700);
  const ultimo = page.locator("#inicio .hero-actions a").last();
  // O primeiro link depois do Hero; Shift+Tab volta dele para o último botão do Hero.
  await page.evaluate(() => {
    const links = [...document.querySelectorAll<HTMLElement>("a[href], button")];
    const ultimoDoHero = links.map((l) => !!l.closest("#inicio")).lastIndexOf(true);
    links[ultimoDoHero + 1]!.focus({ preventScroll: true });
  });
  await page.keyboard.press("Shift+Tab");
  await expect(ultimo).toBeFocused();
  await expect
    .poll(() =>
      ultimo.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
      }),
    )
    .toBe(true);
  expect(await page.locator("#inicio").evaluate((el) => el.scrollTop)).toBe(0);
});

test("com movimento reduzido, o Hero rola normalmente e os cartões não se abrem", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openSite(page);
  const antes = await topo(page, "#inicio h1");
  await rolar(page, 300);
  expect(Math.abs((await topo(page, "#inicio h1")) - (antes - 300))).toBeLessThanOrEqual(1);
  expect(await page.getByTestId("gastronomy-card").evaluateAll((cs) => cs.map((c) => getComputedStyle(c).transform))).toEqual(["none", "none", "none"]);
});

test("desktop: os cartões chegam empilhados no centro, abrem até o lugar e ficam sem transform", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openSite(page);
  const cartoes = page.getByTestId("gastronomy-card");
  const centros = () => cartoes.evaluateAll((cs) => cs.map((c) => { const r = c.getBoundingClientRect(); return r.left + r.width / 2; }));
  const fechados = await centros();
  expect(Math.max(...fechados) - Math.min(...fechados)).toBeLessThanOrEqual(2);
  await scrollToSection(page, "gastronomia");
  await expect.poll(() => cartoes.evaluateAll((cs) => cs.map((c) => getComputedStyle(c).transform))).toEqual(["none", "none", "none"]);
  const abertos = await centros();
  expect(abertos[1]! - abertos[0]!).toBeGreaterThan(300);
  expect(abertos[2]! - abertos[1]!).toBeGreaterThan(300);
});
