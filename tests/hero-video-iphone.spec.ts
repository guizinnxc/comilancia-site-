import { expect, test, webkit, type Page } from "@playwright/test";
import { heroVideo } from "../src/content/images";
import { openSite } from "./helpers";

/* Vídeo do Hero no iPhone: o MP4 direto e novas tentativas quando o navegador recusa a primeira. */

const tocando = (page: Page) =>
  page.getByTestId("hero-video").evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0);

/* O play() é recusado, como no iPhone em segundo plano ou com pouca energia, até window.liberar virar true. */
const recusar = () => {
  const original = HTMLMediaElement.prototype.play;
  const estado = window as unknown as { liberar: boolean; recusas: number };
  estado.recusas = 0;
  HTMLMediaElement.prototype.play = function () {
    if (estado.liberar) return original.call(this);
    estado.recusas++;
    return Promise.reject(new DOMException("recusado", "NotAllowedError"));
  };
};
const liberar = (page: Page) => page.evaluate(() => void ((window as unknown as { liberar: boolean }).liberar = true));
const recusas = (page: Page) => page.evaluate(() => (window as unknown as { recusas: number }).recusas);

test.describe("no celular", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("recusado na abertura: volta a tentar quando a página fica à vista", async ({ page }) => {
    await page.addInitScript(recusar);
    await openSite(page);
    await expect.poll(() => recusas(page)).toBeGreaterThan(0);
    await expect(page.getByTestId("hero-poster")).toHaveCSS("opacity", "1");
    await liberar(page);
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect.poll(() => tocando(page)).toBe(true);
    await expect(page.getByTestId("hero-poster")).toHaveCSS("opacity", "0");
  });

  test("recusado na abertura: o primeiro toque faz tocar", async ({ page }) => {
    await page.addInitScript(recusar);
    await openSite(page);
    await expect.poll(() => recusas(page)).toBeGreaterThan(0);
    await liberar(page);
    await page.locator("#inicio h1").tap();
    await expect.poll(() => tocando(page)).toBe(true);
  });

  test("com o Hero fora da tela, um toque não liga o vídeo", async ({ page }) => {
    await openSite(page);
    await expect.poll(() => tocando(page)).toBe(true);
    await page.evaluate(() => document.getElementById("galeria")!.scrollIntoView({ behavior: "instant" }));
    await expect.poll(() => page.getByTestId("hero-video").evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    await page.locator("#galeria h2").tap();
    expect(await page.getByTestId("hero-video").evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });
});

test("motor do Safari: o vídeo toca a partir do MP4, não do WebM", async ({ baseURL }) => {
  const browser = await webkit.launch({ channel: undefined });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(baseURL!);
  await expect.poll(() => tocando(page), { timeout: 10_000 }).toBe(true);
  expect(await page.getByTestId("hero-video").evaluate((v: HTMLVideoElement) => v.currentSrc)).toContain(heroVideo.mp4);
  await expect(page.getByTestId("hero-poster")).toHaveCSS("opacity", "0");
  await browser.close();
});

test("o vídeo é marcado como automático e sem som antes de tocar", async ({ page }) => {
  await openSite(page);
  await expect.poll(() => tocando(page)).toBe(true);
  const estado = await page.getByTestId("hero-video").evaluate((v: HTMLVideoElement) => [v.autoplay, v.muted, v.hasAttribute("muted"), v.playsInline]);
  expect(estado).toEqual([true, true, true, true]);
});

test("diagnóstico: só com ?video=teste, e mostra o motivo da recusa", async ({ page }) => {
  await openSite(page);
  await expect(page.getByTestId("video-diagnostics")).toHaveCount(0);
  await page.addInitScript(recusar);
  await page.goto("/?video=teste");
  const painel = page.getByTestId("video-diagnostics");
  await expect(painel).toContainText("site: play() RECUSADO NotAllowedError");
  await expect(painel).toContainText(/SITE: (PARADO|TOCANDO)/);
  await expect(painel).toContainText(/CONTROLE: TOCANDO/);
});
