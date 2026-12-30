const COLOURS = ["#457B6B", "#e9c46a", "#f4a261", "#8ecae6", "#ecedec", "#e76f8a"];

// A short burst of paper from one point of the screen. Silent for anyone who asks for less motion.
export function confetti(from?: { x: number; y: number }, pieces = 90) {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const x = from?.x ?? window.innerWidth / 2;
  const y = from?.y ?? window.innerHeight * 0.4;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.confetti = "";
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:100";
  document.body.append(layer);
  for (let i = 0; i < pieces; i++) {
    const piece = document.createElement("i");
    const size = 6 + Math.random() * 6;
    piece.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size * 0.6}px;background:${COLOURS[i % COLOURS.length]};border-radius:1px`;
    layer.append(piece);
    const angle = Math.random() * Math.PI * 2;
    const reach = 60 + Math.random() * Math.min(window.innerWidth * 0.45, 320);
    const dx = Math.cos(angle) * reach;
    const up = Math.sin(angle) * reach * 0.7 - 120;
    const spin = (Math.random() - 0.5) * 1080;
    piece.animate(
      [
        { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
        { transform: `translate(${dx}px,${up}px) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${dx * 1.2}px,${up + 320}px) rotate(${spin}deg)`, opacity: 0 },
      ],
      { duration: 1600 + Math.random() * 900, easing: "cubic-bezier(.2,.6,.4,1)", fill: "forwards" },
    );
  }
  window.setTimeout(() => layer.remove(), 2600);
}

export const confettiFrom = (element: Element, pieces?: number) => {
  const box = element.getBoundingClientRect();
  confetti({ x: box.left + box.width / 2, y: box.top + box.height / 2 }, pieces);
};
