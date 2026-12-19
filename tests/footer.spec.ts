import { expect, test, type Page } from "@playwright/test";
import { openSite } from "./helpers";

/* Vai ao fim da página sem animar e espera a rolagem assentar (a mola do desktop pode ainda estar andando). */
async function irAoFim(page: Page) {
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await expect
    .poll(() => page.evaluate(() => Math.round(window.scrollY + window.innerHeight - document.documentElement.scrollHeight)))
    .toBeGreaterThanOrEqual(-1);
}

const telas = [
  { nome: "celular", viewport: { width: 390, height: 844 } },
  { nome: "desktop", viewport: { width: 1440, height: 900 } },
];

for (const { nome, viewport } of telas) {
  test.describe(`rodapé no ${nome}`, () => {
    test.use({ viewport });

    test("último texto do rodapé fica visível no fim da página", async ({ page }) => {
      await openSite(page);
      await irAoFim(page);
      const copyright = page.locator("#rodape-final p").first();
      await expect(copyright).toBeInViewport({ ratio: 1 });

      const caixa = (await copyright.boundingBox())!;
      expect(caixa.y + caixa.height).toBeLessThanOrEqual(viewport.height);
    });

    test("sem vão abaixo do rodapé", async ({ page }) => {
      await openSite(page);
      await irAoFim(page);
      const { fimRodape, altura } = await page.evaluate(() => ({
        fimRodape: Math.round(document.querySelector("footer")!.getBoundingClientRect().bottom + window.scrollY),
        altura: document.documentElement.scrollHeight,
      }));
      expect(Math.abs(altura - fimRodape)).toBeLessThanOrEqual(1);
    });

    test("Voltar ao topo leva ao início da página", async ({ page }) => {
      await openSite(page);
      await irAoFim(page);
      await page.getByRole("link", { name: "Voltar ao topo" }).click();
      await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 8000 }).toBe(0);
    });
  });
}

/*
 * As fontes de reserva ocupam o mesmo espaço das fontes da web, então a troca não empurra o texto.
 * Mede o título do Hero e o menu duas vezes: só com a reserva (fontes da web bloqueadas) e com as fontes da web.
 * Comparar medidas é estável mesmo com a suíte em paralelo; somar layout-shift não era.
 */
async function medirTexto(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(() => {
    // offset* ignora transform: as entradas animadas (escala, deslocamento) não entram na medida.
    const h1 = document.querySelector<HTMLElement>("h1")!;
    const linhas = [...h1.querySelectorAll<HTMLElement>("span")].map((linha) => linha.offsetWidth);
    const menu = document.querySelector<HTMLElement>("header nav ul");
    return { altura: h1.offsetHeight, largura: Math.max(0, ...linhas), menu: menu?.offsetWidth ?? 0 };
  });
}

for (const { nome, viewport } of telas) {
  test(`fontes de reserva com as mesmas medidas das fontes da web no ${nome}`, async ({ browser }) => {
    const reserva = await browser.newPage({ viewport });
    await reserva.route(/fonts.(googleapis|gstatic).com/, (rota) => rota.abort());
    await openSite(reserva);
    const semWeb = await medirTexto(reserva);
    await reserva.close();

    const web = await browser.newPage({ viewport });
    await openSite(web);
    await web.evaluate(() => document.fonts.load("500 48px \"Cormorant Garamond\""));
    const comWeb = await medirTexto(web);
    await web.close();

    // Até 2% de diferença: abaixo disso a troca não chega a mover o texto de forma perceptível.
    expect(Math.abs(comWeb.altura - semWeb.altura) / semWeb.altura).toBeLessThan(0.02);
    expect(Math.abs(comWeb.largura - semWeb.largura) / semWeb.largura).toBeLessThan(0.02);
    if (semWeb.menu) expect(Math.abs(comWeb.menu - semWeb.menu) / semWeb.menu).toBeLessThan(0.02);
  });
}
