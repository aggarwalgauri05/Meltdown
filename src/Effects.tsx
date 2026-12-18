import { useEffect, useState, useRef } from "react";
import { Heart, House, IceCreamCone, ShoppingBag, Ticket } from "lucide-react";
import { gsap } from "gsap";
import melty from "./melty.webp";
import { money } from "./shop";

const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export function fly(source: Element, url: string) {
  if (reduce()) return;
  const bag = document.querySelector("header .outline");
  if (!bag) return;
  const a = source.getBoundingClientRect(),
    b = bag.getBoundingClientRect();
  const scoop = new Image();
  scoop.src = url;
  scoop.className = "flying";
  scoop.alt = "";
  document.body.append(scoop);
  const startX = a.left + a.width / 2 - 28,
    startY = a.top + a.height / 2 - 28;
  const endX = b.left + b.width / 2 - 28,
    endY = b.top + b.height / 2 - 28;
  gsap
    .timeline({ onComplete: () => scoop.remove() })
    .set(scoop, { x: startX, y: startY })
    .to(scoop, {
      x: (startX + endX) / 2,
      y: Math.max(12, startY - 155),
      rotation: 140,
      scale: 1.4,
      duration: 0.28,
      ease: "power2.out",
    })
    .to(scoop, {
      x: endX,
      y: endY,
      scale: 0.2,
      rotation: 300,
      duration: 0.32,
      ease: "power2.in",
    })
    .to(bag, { scale: 1.08, repeat: 1, yoyo: true, duration: 0.12 });
}
export function celebrate() {
  if (reduce()) return;
  const layer = document.createElement("div");
  layer.className = "confetti";
  layer.setAttribute("aria-hidden", "true");
  for (let n = 0; n < 58; n++) layer.append(document.createElement("i"));
  document.body.append(layer);
  gsap.to(layer.children, {
    x: () => gsap.utils.random(-innerWidth * 0.52, innerWidth * 0.52),
    y: () => gsap.utils.random(-innerHeight * 0.65, innerHeight * 0.35),
    rotation: () => gsap.utils.random(-640, 640),
    duration: 1.15,
    opacity: 0,
    ease: "power2.out",
    onComplete: () => layer.remove(),
  });
}
export function useMagnet() {
  useEffect(() => {
    if (reduce() || !matchMedia("(pointer:fine)").matches) return;
    function move(e: PointerEvent) {
      const el = (e.target as Element).closest<HTMLElement>(
        ".cta:not(:disabled)",
      );
      if (!el || el.closest(".paused")) return;
      const r = el.getBoundingClientRect();
      el.style.translate =
        (e.clientX - r.left - r.width / 2) * 0.05 +
        "px " +
        (e.clientY - r.top - r.height / 2) * 0.12 +
        "px";
    }
    function reset(e: PointerEvent) {
      const el = (e.target as Element).closest<HTMLElement>(".cta");
      if (el) el.style.translate = "";
    }
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerout", reset);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", reset);
    };
  }, []);
}
export function Amount({
  value,
  countUp = false,
}: {
  value: number;
  countUp?: boolean;
}) {
  const last = useRef(countUp ? 0 : value),
    [shown, show] = useState(last.current);
  useEffect(() => {
    const progress = { n: last.current };
    last.current = value;
    if (reduce()) {
      show(value);
      return;
    }
    const tween = gsap.to(progress, {
      n: value,
      duration: 0.36,
      onUpdate: () => show(Math.round(progress.n * 100) / 100),
    });
    return () => {
      tween.kill();
    };
  }, [value]);
  return <span>{money(shown)}</span>;
}
export function MobileBar({ page, count }: { page: string; count: number }) {
  const links = [
    ["home", "Home", House],
    ["shop", "Flavours", IceCreamCone],
    ["offers", "Offers", Ticket],
    ["saved", "Favourites", Heart],
    ["bag", "Bag", ShoppingBag],
  ] as const;
  return (
    <nav className="mobileBar" aria-label="Quick navigation">
      {links.map(([path, name, Icon]) => (
        <a
          key={path}
          href={"#" + path}
          aria-current={page === path ? "page" : undefined}
          onClick={() => window.scrollTo(0, 0)}
        >
          <Icon size={20} />
          {name}
          {path === "bag" && count > 0 && <b>{count}</b>}
        </a>
      ))}
    </nav>
  );
}
export function Journey({ stage }: { stage: number }) {
  return (
    <ol className="milestones" aria-label="Order progress">
      {["Bag", "Checkout", "Confirmed"].map((text, i) => (
        <li
          key={text}
          aria-current={stage === i ? "step" : undefined}
          className={i <= stage ? "done" : ""}
        >
          {text}
        </li>
      ))}
    </ol>
  );
}
export function Truck() {
  return (
    <div className="road" aria-hidden="true">
      <div className="truck">
        <img src={melty} alt="" />
        <svg
          viewBox="0 0 260 122"
          fill="var(--pink)"
          stroke="var(--wine)"
          strokeWidth="4"
          strokeLinejoin="round"
        >
          <path d="M13 94V15Q13 5 26 5H153V94Z" />
          <path d="M154 32H209L232 70H249V94H154Z" fill="var(--butter)" />
          <path d="M164 41H202L219 68H164Z" fill="var(--milk)" />
          <path d="M5 87H253V99H5Z" fill="var(--cherry)" />
          <text
            x="25"
            y="57"
            fontSize="25"
            fontFamily="Bagel Fat One"
            fill="var(--cherry)"
            stroke="none"
          >
            Meltdown
          </text>
          {[52, 204].map((x) => (
            <g key={x}>
              <circle cx={x} cy="98" r="20" fill="var(--text)" />
              <circle cx={x} cy="98" r="10" fill="var(--milk)" />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
