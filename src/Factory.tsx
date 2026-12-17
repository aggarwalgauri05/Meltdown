import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { menu, money, unit } from "./shop";
import { Pint, Size } from "./Counter";

const descriptions = [
  "Pink, jammy and a little tart. Think strawberries folded through a cloud of cream.",
  "Roasted pistachios, a pinch of salt and a slow, nutty finish.",
  "A dark cocoa scoop with pockets of melting chocolate.",
  "A bright, sunny mango sorbet. One of our four vegan flavours.",
  "Soft vanilla and tiny specks of bean. Pair it with Coffee Crush.",
  "A tangy blueberry swirl for the purple-tongue club. Vegan.",
  "Cold coffee in scoop form with a bittersweet espresso finish.",
  "Cool mint with little shards of dark chocolate in every scoop.",
  "A sharp, zingy lemon sorbet for hot afternoons. Vegan.",
  "Tart raspberry with a ruby-red swirl. Vegan.",
  "Vanilla cream with a very generous helping of chocolate cookie crumbs.",
  "Buttery ribbons of caramel with a salty little kick.",
];
function Gear({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + r / 40 + ")"}>
      <g className="cog">
        <circle
          r="36"
          fill="var(--butter)"
          strokeWidth="11"
          strokeDasharray="11 7.85"
        />
        <circle r="27" fill="var(--butter)" />
        <circle r="10" fill="var(--cream)" />
        {[0, 90, 180, 270].map((a) => (
          <path key={a} transform={"rotate(" + a + ")"} d="M0 12V25" />
        ))}
      </g>
    </g>
  );
}
export function Factory({ buy }: { buy: (id: number, size: number) => void }) {
  const [id, pick] = useState(0),
    [size, set] = useState(0);
  const p = menu[id];
  return (
    <section className="factory" id="factory" aria-label="Flavour factory">
      <div className="shell machine">
        <div className="apparatus">
          <svg
            viewBox="0 0 540 436"
            aria-hidden="true"
            stroke="currentColor"
            fill="var(--cream)"
            strokeWidth="4"
            strokeLinejoin="round"
          >
            <path
              d="M83 263V121Q83 62 142 62H300Q350 62 350 112V140"
              strokeWidth="38"
              fill="none"
            />
            <path
              d="M83 263V121Q83 62 142 62H300Q350 62 350 112V140"
              stroke="var(--cream)"
              strokeWidth="30"
              fill="none"
            />
            <path
              className="flow"
              d="M83 263V121Q83 62 142 62H300Q350 62 350 112V140"
              stroke={p.color}
              strokeWidth="20"
              strokeDasharray="32 10"
              fill="none"
            />
            <rect
              x="45"
              y="174"
              width="155"
              height="180"
              rx="26"
              fill="var(--pink)"
            />
            <rect x="62" y="163" width="42" height="15" rx="4" />
            <circle cx="119" cy="234" r="42" />
            <g className="needle">
              <path d="M119 234L98 211" />
              <circle cx="119" cy="234" r="6" fill="currentColor" />
            </g>
            <path d="M76 296h88m-88 14h88m-88 14h88" />
            <Gear x={179} y={151} r={41} />
            <Gear x={235} y={115} r={24} />
            <path
              d="M283 99h134v57q0 21-21 21h-92q-21 0-21-21z"
              fill={p.color}
            />
            <rect x="272" y="90" width="156" height="16" rx="7" />
            <path d="M326 177v17h48v-17M324 137h52" />
            <path
              d="M350 204v27"
              stroke={p.color}
              strokeWidth="18"
              strokeLinecap="round"
              className="pour"
            />
            <rect x="15" y="354" width="510" height="56" rx="28" />
            {Array.from({ length: 10 }, (_, i) => (
              <g key={i} transform={"translate(" + (47 + i * 49) + " 382)"}>
                <circle r="15" fill="var(--pink)" />
                <path className="wheel" d="M-9 0H9" />
              </g>
            ))}
            <path d="M62 410v17h30v-17m352 0v17h30v-17" />
            <path
              d="M445 113l30-13m-32 38 43 4m-43 16 22 15"
              strokeLinecap="round"
            />
          </svg>
          <div key={id} className="batch">
            <Pint id={id} />
          </div>
        </div>
        <div className="mix">
          <span className="handwriting">Mr. Melty’s flavour factory</span>
          <div key={id} aria-live="polite">
            <h2>{p.name}</h2>
            <p>{descriptions[id]}</p>
          </div>
          <div className="switch">
            <button
              aria-label="Previous flavour"
              onClick={() => pick((id + 11) % 12)}
            >
              <ArrowLeft />
            </button>
            <span>{String(id + 1).padStart(2, "0")} / 12</span>
            <button
              aria-label="Next flavour"
              onClick={() => pick((id + 1) % 12)}
            >
              <ArrowRight />
            </button>
          </div>
          <div className="actions">
            <Size id={id} size={size} change={set} />
            <button className="cta" onClick={() => buy(id, size)}>
              Add to bag · {money(unit(id, size).price)}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
