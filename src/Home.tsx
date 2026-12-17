import { useState, useRef, useLayoutEffect } from "react";
import { ArrowRight, Star, Pause, Play } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import mascot from "./melty.webp";
import { menu, money } from "./shop";
import { Factory } from "./Factory";
import { Pint } from "./Counter";
import "./home.css";
gsap.registerPlugin(ScrollTrigger);
type Buy = (id: number, size: number) => void;
const moods = [
  ["Need a hug", "A little sunshine", "Feeling fancy", "Just one more episode"],
  ["Fruity", "Rich & creamy", "Surprise me"],
];
const matches = [
  [0, 2, 4],
  [3, 1, 8],
  [5, 11, 9],
  [9, 10, 6],
];
function Quiz({ buy }: { buy: Buy }) {
  const [first, F] = useState(-1),
    [result, R] = useState(-1);
  return (
    <section className="quiz" id="quiz">
      <div className="shell">
        <span className="handwriting">Mr. Melty’s two-question quiz</span>
        {result < 0 ? (
          <>
            <h2>{first < 0 ? "What’s your mood?" : "What are you craving?"}</h2>
            <div className="answers">
              {moods[first < 0 ? 0 : 1].map((s, i) => (
                <button
                  className="outline"
                  key={s}
                  onClick={() => (first < 0 ? F(i) : R(matches[first][i]))}
                >
                  {s}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="result" aria-live="polite">
            <Pint id={result} />
            <div>
              <h2>{menu[result].name}</h2>
              <button className="cta" onClick={() => buy(result, 0)}>
                Add 125 ml · {money(menu[result].price)}
              </button>
            </div>
          </div>
        )}
        {first >= 0 && (
          <button
            className="link"
            onClick={() => {
              F(-1);
              R(-1);
            }}
          >
            Start over
          </button>
        )}
      </div>
    </section>
  );
}
type Note = { flavour: string; score: number; body: string };
function Reviews() {
  const [notes, set] = useState<Note[]>(() => {
    try {
      localStorage.removeItem("melty-notes");
      return JSON.parse(localStorage.getItem("melty-notes-v2") || "[]");
    } catch {
      return [];
    }
  });
  const [body, B] = useState(""),
    [score, S] = useState(0),
    [id, I] = useState(0),
    [msg, M] = useState("");
  return (
    <section className="reviews shell" id="reviews">
      <div>
        <span className="handwriting">Reviews from your freezer</span>
        <h2>The scoop wall.</h2>
        <p>
          {notes.length
            ? "Your tasting notes, saved on this device."
            : "First spoonful? Leave a review. Notes stay on this device."}
        </p>
        <div className="papers">
          {notes.map((n, i) => (
            <blockquote key={i}>
              <b>{n.flavour}</b>
              <div aria-label={n.score + " stars"}>{"★".repeat(n.score)}</div>
              {n.body}
            </blockquote>
          ))}
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!body.trim() || !score)
            return M("Pick a star rating and write a few words.");
          const next = [
            { body: body.trim(), score, flavour: menu[id].name },
            ...notes,
          ];
          set(next);
          B("");
          S(0);
          try {
            localStorage.setItem("melty-notes-v2", JSON.stringify(next));
            M("Pinned to your wall!");
          } catch {
            M("Visible until you close this page.");
          }
        }}
      >
        <label>
          Which flavour?
          <select value={id} onChange={(e) => I(+e.target.value)}>
            {menu.map((p, i) => (
              <option key={i} value={i}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <div className="stars">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={n + " stars"}
              aria-pressed={n === score}
              onClick={() => S(n)}
            >
              <Star fill={n <= score ? "currentColor" : "none"} />
            </button>
          ))}
        </div>
        <textarea
          aria-label="Your review"
          placeholder="Tell us about that first bite…"
          maxLength={180}
          value={body}
          onChange={(e) => B(e.target.value)}
        />
        <button className="cta">Pin my review</button>
        <div role="status">{msg}</div>
      </form>
    </section>
  );
}
function ringSound() {
  if (!window.AudioContext) return;
  const audio = new AudioContext();
  for (const hz of [1108, 1662, 2216]) {
    const tone = audio.createOscillator(),
      gain = audio.createGain();
    tone.frequency.value = hz;
    gain.gain.value = 0.06;
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 1);
    tone.connect(gain).connect(audio.destination);
    tone.start();
    tone.stop(audio.currentTime + 1);
  }
  setTimeout(() => audio.close(), 1300);
}
export function Home({ shop, buy }: { shop: () => void; buy: Buy }) {
  const scope = useRef<HTMLDivElement>(null),
    [paused, P] = useState(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [rings, R] = useState(0);
  useLayoutEffect(() => {
    if (paused) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "back.out(1.4)" } })
        .from(".awning", { yPercent: -105, duration: 0.48 })
        .from(".vendor", { yPercent: 105, rotation: -4, duration: 0.85 }, 0.1)
        .from(
          ".pitch h1 span",
          { y: 55, autoAlpha: 0, stagger: 0.11, duration: 0.57 },
          0.13,
        )
        .from(".shine", { scale: 0, rotation: -130, stagger: 0.13 }, 0.54);
      gsap.to(".vendor", {
        rotation: 1.7,
        y: -8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        duration: 2,
      });
      gsap.to(".shine", {
        rotation: 40,
        scale: 1.25,
        repeat: -1,
        yoyo: true,
        stagger: 0.3,
        duration: 1.5,
      });
      gsap.from(".apparatus", {
        scrollTrigger: {
          trigger: ".factory",
          start: "top 95%",
          end: "center 65%",
          scrub: 0.45,
        },
        xPercent: -3,
        rotation: -4,
      });
      gsap.to(".cog", {
        rotation: 360,
        transformOrigin: "50% 50%",
        scrollTrigger: { trigger: ".factory", scrub: 1 },
      });
      gsap.from(".answers button", {
        y: 25,
        rotation: -3,
        stagger: 0.08,
        scrollTrigger: { trigger: ".quiz", start: "top 85%" },
      });
    }, scope);
    return () => ctx.revert();
  }, [paused]);
  function ring() {
    R((x) => x + 1);
    if (!paused) {
      ringSound();
      const root = scope.current!;
      gsap.fromTo(
        root.querySelector(".vendorJump"),
        { y: 0 },
        { y: -36, repeat: 1, yoyo: true, duration: 0.24, overwrite: true },
      );
      gsap.fromTo(
        root.querySelector(".bell svg"),
        { rotate: -18 },
        {
          rotate: 0,
          ease: "elastic.out(1,.2)",
          duration: 0.85,
          overwrite: true,
        },
      );
      gsap.utils.toArray<HTMLElement>(".sprinkle", root).forEach((el, i) => {
        const x = (Math.random() - 0.5) * root.clientWidth * 0.65;
        gsap
          .timeline({ defaults: { overwrite: "auto" } })
          .fromTo(
            el,
            { x: 0, y: 0, opacity: 1, rotation: 0 },
            {
              x: x * 0.55,
              y: -120 - Math.random() * 285,
              rotation: i * 35,
              duration: 0.46,
              ease: "power2.out",
            },
          )
          .to(el, { x, y: 90, opacity: 0, duration: 0.65, ease: "power2.in" });
      });
    }
  }
  return (
    <div ref={scope} className={"home " + (paused ? "paused" : "")}>
      <div className="awning" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <section className="window">
        <div className="shell scene">
          <div className="pitch">
            <h1>
              <span>Life happens.</span>
              <span>Ice cream</span>
              <span>helps.</span>
            </h1>
            <p>
              Meet Meltdown, your online ice cream parlour. Pick from 12
              flavours and watch your cone stack up, scoop by scoop.
            </p>
            <div className="actions">
              <button className="cta" onClick={shop}>
                Get scooping <ArrowRight />
              </button>
              <button
                className="link"
                onClick={() =>
                  document.getElementById("quiz")?.scrollIntoView({
                    behavior: paused ? "instant" : "smooth",
                  })
                }
              >
                Find my flavour
              </button>
            </div>
          </div>
          <div
            className="booth"
            onPointerMove={(e) => {
              if (paused || e.pointerType !== "mouse") return;
              const box = e.currentTarget.getBoundingClientRect();
              gsap.to(e.currentTarget.querySelector(".follow"), {
                x: 24 * ((e.clientX - box.left) / box.width - 0.5),
                duration: 0.35,
                overwrite: true,
              });
            }}
          >
            <div className="follow">
              <div className="vendorJump">
                <img
                  className="vendor"
                  src={mascot}
                  alt="Mr. Melty holding a triple scoop cone"
                />
              </div>
            </div>
            <span className="shine" aria-hidden="true">
              ✦
            </span>
            <span className="shine second" aria-hidden="true">
              ✧
            </span>
            <span className="hello" aria-live="polite">
              {
                ["Mr. Melty", "Ding ding!", "Extra sprinkles!", "You rang?"][
                  rings % 4
                ]
              }
              <svg viewBox="0 0 80 44" aria-hidden="true">
                <path
                  d="M72 3Q60 40 8 32m17-13L7 32l18 10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                />
              </svg>
            </span>
            {Array.from({ length: 34 }, (_, i) => (
              <i className="sprinkle" key={i} />
            ))}
            <button
              className="bell"
              aria-label="Ring the service bell"
              onClick={ring}
            >
              <span>Ring me!</span>
              <svg
                viewBox="0 0 114 84"
                stroke="currentColor"
                strokeWidth="4"
                fill="var(--butter)"
              >
                <path d="M57 13v16" />
                <rect x="45" y="5" width="24" height="9" rx="4" />
                <path d="M14 65a43 43 0 0 1 86 0Z" />
                <path
                  d="M28 50q3-10 16-16"
                  stroke="var(--milk)"
                  strokeLinecap="round"
                  strokeWidth="6"
                />
                <rect
                  x="6"
                  y="65"
                  width="102"
                  height="13"
                  rx="6"
                  fill="var(--cherry)"
                />
              </svg>
            </button>
          </div>
        </div>
        <button
          className="motion"
          aria-label={paused ? "Play animations" : "Pause animations"}
          onClick={() => P(!paused)}
        >
          {paused ? <Play size={17} /> : <Pause size={17} />}
        </button>
      </section>
      <div className="tiles" />
      <div className="marquee">
        <div>
          {[0, 1, 2, 3].map((n) => (
            <span key={n} aria-hidden={n !== 0}>
              12 flavours ✦ 3 tub sizes ✦ 4 vegan picks ✦ Free delivery above
              ₹999 ✦{" "}
            </span>
          ))}
        </div>
      </div>
      <Factory buy={buy} />
      <Quiz buy={buy} />
      <Reviews />
      <section className="sendoff">
        <h2>
          Enough scrolling.
          <br />
          Your ice cream is melting.
        </h2>
        <button className="cta" onClick={shop}>
          Build my stack <ArrowRight />
        </button>
      </section>
    </div>
  );
}
