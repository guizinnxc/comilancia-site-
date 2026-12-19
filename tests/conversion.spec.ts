import { expect, test } from "@playwright/test";
import { openSite, scrollToSection } from "./helpers";

test.describe("conversão no celular", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("nenhum botão fica preso na tela ao rolar; WhatsApp e telefone estão no menu e no rodapé", async ({ page }) => {
    await openSite(page);
    for (const secao of ["historia", "galeria", "contato"]) {
      await scrollToSection(page, secao);
      const fixos = await page.evaluate(
        () =>
          [...document.querySelectorAll("a, button")].filter((el) => {
            if (!el.getClientRects().length || el.closest("header")) return false;
            for (let pai: Element | null = el; pai; pai = pai.parentElement) if (getComputedStyle(pai).position === "fixed") return true;
            return false;
          }).length,
      );
      expect(fixos).toBe(0);
    }
    await expect(page.locator('footer a[href*="wa.me"]')).toBeVisible();
    await expect(page.locator('footer a[href^="tel:"]')).toBeVisible();
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await expect(page.locator('#menu-mobile a[href*="wa.me"]').first()).toBeVisible();
  });

  test("WhatsApp flutuante não aparece no celular", async ({ page }) => {
    await openSite(page);
    await scrollToSection(page, "historia");
    await expect(page.locator("#historia h2")).toBeVisible();
    await expect(page.getByTestId("floating-whatsapp")).toBeHidden();
  });

});

test.describe("conversão no desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("WhatsApp flutuante no desktop", async ({ page }) => {
    await openSite(page);
    const floating = page.getByTestId("floating-whatsapp");
    await expect(floating).toBeHidden();

    await scrollToSection(page, "historia");
    await expect(floating).toBeVisible();
    await expect(floating).toHaveAttribute("href", /wa\.me/);
    await expect(floating).toHaveAttribute("aria-label", "Fale conosco pelo WhatsApp");
  });

  test("rótulo do WhatsApp flutuante abre com recorte, sem mudar a largura", async ({ page }) => {
    await openSite(page);
    await scrollToSection(page, "historia");
    const floating = page.getByTestId("floating-whatsapp");
    await expect(floating).toBeVisible();
    await page.waitForTimeout(500);

    const read = () =>
      floating.evaluate((element) => ({
        clip: getComputedStyle(element).clipPath,
        width: element.getBoundingClientRect().width,
      }));
    const closed = await read();
    // Fechado: só o círculo do ícone (56 px) fica à mostra.
    expect(closed.clip).toMatch(/^inset\(0px 0px 0px (calc|\d)/);

    // O ponto do hover é o círculo do ícone, à direita: o resto do botão está recortado e não recebe o mouse.
    await floating.hover({ position: { x: closed.width - 28, y: 28 } });
    await expect.poll(async () => (await read()).clip).toMatch(/^inset\(0px round/);
    expect((await read()).width).toBe(closed.width);
  });
});

test("WhatsApp flutuante não cobre o Voltar ao topo", async ({ page }) => {
  // Entre 768 e 1280 px o link do rodapé fica no canto direito, embaixo do botão flutuante.
  await page.setViewportSize({ width: 1024, height: 768 });
  await openSite(page);
  const floating = page.getByTestId("floating-whatsapp");
  await scrollToSection(page, "historia");
  await expect(floating).toBeVisible();

  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  const back = page.getByRole("link", { name: "Voltar ao topo" });
  await expect(back).toBeInViewport();

  // O botão sai de cena ou, pelo menos, não encosta no link.
  const covers = async () => {
    if (!(await floating.isVisible())) return false;
    const [a, b] = await Promise.all([floating.boundingBox(), back.boundingBox()]);
    if (!a || !b) return false;
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  };
  await expect.poll(covers).toBe(false);
});
