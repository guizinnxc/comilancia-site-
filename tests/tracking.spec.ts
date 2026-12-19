import { expect, test, type Page } from "@playwright/test";
import { openSite, scrollToSection } from "./helpers";

/* Eventos de contato no dataLayer (src/lib/tracking.ts), em todos os links de WhatsApp, telefone e rota. */

const CONTATO = 'a[href^="tel:"], a[href*="wa.me"], a[href*="google.com/maps/dir"]';

/* Aciona cada link de contato do trecho, sem abrir o destino, e devolve os eventos enviados. */
async function acionar(page: Page, trecho: string) {
  return page.evaluate(
    ([trecho, contato]) => {
      const barrar = (evento: Event) => evento.preventDefault();
      window.addEventListener("click", barrar);
      window.dataLayer = [];
      const links = [...document.querySelector(trecho!)!.querySelectorAll<HTMLAnchorElement>(contato!)];
      const raiz = document.querySelector<HTMLAnchorElement>(trecho!)!;
      for (const link of raiz.matches(contato!) ? [raiz] : links) link.click();
      window.removeEventListener("click", barrar);
      return window.dataLayer;
    },
    [trecho, CONTATO],
  );
}

const evento = (tipo: string, local: string) => ({ event: `clique_${tipo}`, local });

test("celular: cada link de contato envia o evento com o seu local", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSite(page);
  expect(await acionar(page, "#inicio")).toEqual([evento("rota", "hero")]);
  expect(await acionar(page, "#contato")).toEqual([evento("telefone", "localizacao"), evento("rota", "localizacao")]);
  expect(await acionar(page, "footer")).toEqual([evento("telefone", "rodape"), evento("whatsapp", "rodape")]);
  await page.getByRole("button", { name: "Abrir menu" }).click();
  await expect(page.locator("#menu-mobile")).toBeVisible();
  expect(await acionar(page, "#menu-mobile")).toEqual([
    evento("whatsapp", "menu"),
    evento("telefone", "menu"),
    evento("whatsapp", "menu"),
  ]);
});

test("desktop: o WhatsApp flutuante também é medido, e nenhum link de contato fica sem local", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openSite(page);
  await scrollToSection(page, "historia");
  await expect(page.getByTestId("floating-whatsapp")).toBeVisible();
  expect(await acionar(page, "[data-testid=floating-whatsapp]")).toEqual([evento("whatsapp", "flutuante")]);
  const semLocal = await page.locator(CONTATO).evaluateAll((links) => links.filter((l) => !l.closest("[data-local]")).length);
  expect(semLocal).toBe(0);
});

test("outros links não geram evento, e o link medido abre normalmente", async ({ page, context }) => {
  await context.route(/google\.com\/maps\/dir/, (route) => route.fulfill({ body: "mapa" }));
  await openSite(page);
  await page.locator("#gastronomia").getByRole("link", { name: /Venha hoje/ }).first().click();
  expect(await page.evaluate(() => window.dataLayer ?? [])).toEqual([]);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  const [aba] = await Promise.all([
    context.waitForEvent("page"),
    page.locator("#inicio").getByRole("link", { name: /Como chegar/ }).click(),
  ]);
  await aba.waitForLoadState();
  expect(aba.url()).toContain("/maps/dir/");
  expect(await page.evaluate(() => window.dataLayer)).toEqual([evento("rota", "hero")]);
});

test("GTM: sem ID nada é baixado; com ID válido carrega o script; com ID inválido não", async ({ page }) => {
  const pedidos: string[] = [];
  await page.route(/googletagmanager\.com/, (route) => {
    pedidos.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: "" });
  });
  await openSite(page);
  expect(pedidos).toEqual([]);

  const iniciar = (id: string) =>
    page.evaluate(async (id) => {
      const modulo = "/src/lib/tracking.ts";
      const { startTracking } = (await import(/* @vite-ignore */ modulo)) as { startTracking: (id: string) => void };
      startTracking(id);
    }, id);
  await iniciar("errado");
  expect(await page.locator('script[src*="googletagmanager"]').count()).toBe(0);
  await iniciar("GTM-TESTE01");
  await expect.poll(() => pedidos).toEqual(["https://www.googletagmanager.com/gtm.js?id=GTM-TESTE01"]);
  expect(await page.evaluate(() => window.dataLayer?.[0])).toMatchObject({ event: "gtm.js" });
});
