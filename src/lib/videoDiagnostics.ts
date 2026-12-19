/*
 * Diagnóstico do vídeo do Hero, para celulares de verdade: abre com ?video=teste no endereço e mostra na tela o que o
 * aparelho responde. Só é baixado com esse parâmetro. Ao lado do vídeo do site há um vídeo de controle, só com HTML:
 * se o controle toca e o do site não, o defeito é do site; se nenhum toca, é uma regra ou ajuste do aparelho.
 */
import { heroVideo } from "../content/images";

const EVENTS = ["loadstart", "loadedmetadata", "canplay", "play", "playing", "pause", "waiting", "stalled", "suspend", "abort", "emptied", "error"];

export function startVideoDiagnostics() {
  const start = performance.now();
  const lines: string[] = [];
  const panel = document.createElement("div");
  panel.dataset.testid = "video-diagnostics";
  panel.style.cssText =
    "position:fixed;inset:auto 0 0 0;max-height:72vh;overflow:auto;z-index:9999;background:#fff;color:#111;font:12px/1.4 monospace;padding:10px 12px 28px;text-align:left;word-break:break-word";
  const state = document.createElement("div");
  const log = document.createElement("div");
  const control = document.createElement("div");
  control.innerHTML = `<b>Controle (só HTML):</b> <video data-nome="controle" autoplay muted loop playsinline src="${heroVideo.mp4}" style="height:96px;vertical-align:middle"></video>`;
  panel.append(control, state, log);
  document.body.append(panel);

  const note = (text: string) => {
    if (lines.length >= 40) return;
    lines.push(`${((performance.now() - start) / 1000).toFixed(1)}s ${text}`);
    log.innerHTML = "";
    for (const line of lines) log.append(Object.assign(document.createElement("div"), { textContent: line }));
  };
  const name = (v: HTMLMediaElement) => (v.dataset.nome === "controle" ? "controle" : "site");

  // O resultado de cada play(): é aqui que o navegador diz por que recusou.
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    const result = play.call(this);
    result.then(
      () => note(`${name(this)}: play() aceito`),
      (e: DOMException) => note(`${name(this)}: play() RECUSADO ${e.name}: ${e.message}`),
    );
    return result;
  };
  for (const type of EVENTS)
    document.addEventListener(
      type,
      (e) => e.target instanceof HTMLVideoElement && note(`${name(e.target)}: ${type}${e.target.error ? ` código ${e.target.error.code} ${e.target.error.message}` : ""}`),
      true,
    );
  document.addEventListener("visibilitychange", () => note(`página ${document.visibilityState}`));

  const describe = (v: HTMLVideoElement | null) =>
    v
      ? `${v.paused ? "PARADO" : "TOCANDO"} ${v.currentTime.toFixed(1)}s | arquivo ${v.currentSrc.split("/").pop() || "nenhum"} | pronto ${v.readyState} rede ${v.networkState} | mudo ${v.muted}/${v.hasAttribute("muted")} auto ${v.autoplay}`
      : "não encontrado";
  const probe = document.createElement("video");
  const refresh = () => {
    const site = document.querySelector<HTMLVideoElement>("[data-testid=hero-video]");
    const poster = document.querySelector("[data-testid=hero-poster]");
    state.innerText = [
      `SITE: ${describe(site)} | foto por cima ${poster ? getComputedStyle(poster).opacity : "?"}`,
      `CONTROLE: ${describe(control.querySelector("video"))}`,
      `${navigator.userAgent.replace(/^.*?\(/, "(").slice(0, 170)}`,
      `tela ${innerWidth}x${innerHeight} | ${document.visibilityState} | menos movimento ${matchMedia("(prefers-reduced-motion: reduce)").matches} | mp4 "${probe.canPlayType("video/mp4")}" av1 "${probe.canPlayType('video/webm; codecs="av01.0.08M.08"')}"`,
    ].join("\n");
  };
  refresh();
  setInterval(refresh, 500);
}
