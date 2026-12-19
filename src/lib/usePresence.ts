import { useCallback, useRef, useState, type RefObject } from "react";
import { gsap, useGSAP } from "./motion";

type Vars = gsap.TweenVars;

/*
 * Entrada e saída animadas com GSAP, no lugar do AnimatePresence: o elemento continua montado enquanto a animação de
 * saída roda e só sai da página quando ela termina. Se ele voltar a aparecer no meio da saída, a entrada continua do
 * ponto em que estava, sem salto.
 *
 * `hidden` é o estado de fora (de onde entra e para onde sai), `shown` o estado de dentro, e `duration` vale para os
 * dois sentidos. Ao montar, o GSAP põe o elemento em `hidden` antes da primeira pintura e anima até `shown`.
 * Devolve `mounted` (se o elemento deve estar na página) e `present` (falso durante a saída: o elemento já não
 * deve aceitar toque nem foco).
 */
export function usePresence<T extends HTMLElement>(
  show: boolean,
  ref: RefObject<T>,
  { hidden, shown, duration, ease = "power4.out" }: { hidden: Vars; shown: Vars; duration: number; ease?: string },
) {
  const [mounted, setMounted] = useState(show);
  // Ao reaparecer, monta já neste render: nada de um quadro vazio entre a ordem e a entrada.
  if (show && !mounted) setMounted(true);
  const entered = useRef(false);
  const finish = useCallback(() => setMounted(false), []);

  useGSAP(
    () => {
      const element = ref.current;
      if (!element) {
        entered.current = false;
        return;
      }
      gsap.killTweensOf(element);
      if (show) {
        // Primeira entrada desde que montou: parte do estado de fora. Uma volta no meio da saída parte de onde está.
        if (!entered.current) gsap.set(element, hidden);
        entered.current = true;
        gsap.to(element, { ...shown, duration, ease });
      } else {
        gsap.to(element, {
          ...hidden,
          duration,
          ease,
          onComplete: () => {
            entered.current = false;
            finish();
          },
        });
      }
    },
    { dependencies: [show, mounted] },
  );

  return { mounted: mounted || show, present: show };
}
