import { expect, test } from "@playwright/test";
import { noHorizontalOverflow, openSite, scrollToSection } from "./helpers";

/* Celular deitado: texto e vídeo do Hero lado a lado, com o prato reconhecível. E a área de toque do logo. */

for (const [width, height] of [
  [568, 320],
  [740, 360],
  [844, 390],
  [932, 430],
] as const) {
  test(`deitado ${width}×${height}: texto à esquerda, vídeo quadrado à direita, inteiro na tela`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openSite(page);
    await page.evaluate(() => document.fonts.ready);
    // offset* e as caixas da grade não dependem da animação de entrada; a moldura entra só por recorte.
    const { video, texto, titulo, cabecalho } = await page.evaluate(() => {
      const caixa = (s: string) => document.querySelector(s)!.getBoundingClientRect().toJSON() as DOMRect;
      return {
        video: caixa("[data-testid=hero-frame]"),
        texto: caixa("[data-hero-copy]"),
        titulo: caixa("#inicio h1"),
        cabecalho: caixa("header"),
      };
    });
    expect(texto.right).toBeLessThanOrEqual(video.left);
    expect(Math.abs(video.width - video.height)).toBeLessThan(2);
    expect(video.height).toBeGreaterThanOrEqual(200);
    expect(video.top).toBeGreaterThanOrEqual(cabecalho.bottom);
    expect(video.bottom).toBeLessThanOrEqual(height);
    expect(titulo.top).toBeGreaterThanOrEqual(cabecalho.bottom);
    expect(titulo.bottom).toBeLessThanOrEqual(height);
    expect(await noHorizontalOverflow(page)).toBe(true);
  });
}

for (const [width, height] of [
  [320, 568],
  [360, 640],
  [393, 690],
  [430, 932],
] as const) {
  test(`em pé ${width}×${height}: vídeo na tela inteira, texto no alto, prato livre e ações no pé`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openSite(page);
    await page.evaluate(() => document.fonts.ready);
    const r = await page.evaluate(() => {
      const caixa = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const util = document.documentElement.clientWidth;
      const centros = ["#inicio h1", "#inicio .hero-actions", "#inicio .hero-badge p"].map((s) => caixa(s).left + caixa(s).width / 2);
      const video = caixa("[data-testid=hero-frame]");
      const secao = caixa("#inicio");
      return {
        util,
        centros,
        video: [video.left, video.top, video.right - secao.right, video.bottom - secao.bottom],
        secao: secao.height,
        titulo: caixa("#inicio h1").top,
        cabecalho: caixa("header").bottom,
        botoes: caixa("#inicio .hero-actions").bottom,
        vaoDoPrato: caixa("#inicio .hero-actions a").top - caixa("#inicio .hero-badge").bottom,
        veu: getComputedStyle(document.querySelector("[data-testid=hero-frame]")!, "::after").backgroundImage,
      };
    });
    for (const medida of r.video) expect(Math.abs(medida)).toBeLessThanOrEqual(1);
    expect(r.secao).toBeGreaterThanOrEqual(height - 1);
    expect(r.titulo).toBeGreaterThanOrEqual(r.cabecalho);
    expect(r.botoes).toBeLessThanOrEqual(height);
    expect(r.botoes).toBeGreaterThanOrEqual(height - 48);
    // O meio da tela fica para a comida: do selo até os botões não há nada.
    if (height >= 640) expect(r.vaoDoPrato).toBeGreaterThanOrEqual(height * 0.28);
    for (const centro of r.centros) expect(Math.abs(centro - r.centros[0]!)).toBeLessThanOrEqual(1);
    expect(r.veu).toContain("rgba(8, 8, 8, 0.66)");
    await expect(page.getByTestId("hero-address")).toBeHidden();
    expect(await noHorizontalOverflow(page)).toBe(true);
  });
}

test("no desktop baixo, o Hero não muda", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await openSite(page);
  const frame = (await page.getByTestId("hero-frame").boundingBox())!;
  expect(Math.abs(frame.width / frame.height - 9 / 16)).toBeLessThan(0.01);
});

test("logo reduzido: 44×44 px de área de toque, com o mesmo tamanho visual", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSite(page);
  await scrollToSection(page, "historia");
  const logo = page.getByTestId("header-logo");
  await expect(logo).toHaveCSS("transform", "matrix(0.75, 0, 0, 0.75, 0, 0)");
  const { altura, largura, toca } = await logo.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const meio = r.top + r.height / 2;
    return {
      altura: r.height,
      largura: r.width,
      toca: [-21.9, 21.9].map((d) => el.contains(document.elementFromPoint(x, meio + d))),
    };
  });
  expect(Math.round(altura)).toBe(36);
  expect(largura).toBeGreaterThanOrEqual(44);
  expect(toca).toEqual([true, true]);
});
