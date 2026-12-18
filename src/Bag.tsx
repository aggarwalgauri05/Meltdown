import { Amount, celebrate } from "./Effects";
import melty from "./melty.webp";
import { useState, useRef, useEffect } from "react";
import { ArrowRight, Trash2, Ticket, Copy } from "lucide-react";
import { key, menu, money, unit, type Bill, type Line } from "./shop";
import { Size, Step, Pint } from "./Counter";
export function Summary({
  b,
  checkout,
  lines,
}: {
  lines: Line[];
  b: Bill;
  checkout?: () => void;
}) {
  return (
    <aside id="summary">
      <div className="summaryTitle">
        <h2>The scoop</h2>
        <div className="pints">
          {lines.slice(-3).map((l) => (
            <Pint key={key(l)} id={l.id} />
          ))}
        </div>
      </div>
      <p>
        {b.count} {b.count === 1 ? "tub" : "tubs"} at MRP{" "}
        <span>{money(b.mrp)}</span>
      </p>
      <p>
        Product discount <span>−{money(b.mrp - b.subtotal)}</span>
      </p>
      <p>
        Coupon {b.active?.code}
        <span>
          {b.saving ? "−" : ""}
          {money(b.saving)}
        </span>
      </p>
      <p>
        Delivery <span>{b.fee ? money(b.fee) : "Free"}</span>
      </p>
      <p className="total">
        Total payable <Amount value={b.total} />
      </p>
      <strong>
        You save <Amount value={b.mrp - b.subtotal + b.saving} />
      </strong>
      {checkout && (
        <button className="cta" onClick={checkout}>
          Checkout <ArrowRight />
        </button>
      )}
    </aside>
  );
}
export function Bag({
  lines,
  b,
  edit,
  offers,
  clear,
  save,
}: {
  lines: Line[];
  b: Bill;
  edit: (l: Line, v: Line) => void;
  offers: () => void;
  clear: () => void;
  save: (l: Line) => void;
}) {
  return (
    <>
      <div className="cold">
        <div className="cooler" aria-hidden="true">
          {lines
            .flatMap((l) =>
              Array.from({ length: Math.min(l.q, 4) }, (_, i) => (
                <Pint key={key(l) + ":" + i} id={l.id} />
              )),
            )
            .slice(-4)}
          <div>Meltdown</div>
        </div>
        <div className="delivery">
          {!b.fee && <img src={melty} alt="" />}
          {b.fee
            ? "Add " + money(1000 - b.subtotal) + " more for free delivery"
            : "Free delivery unlocked"}
          <div className="track">
            <div
              style={{
                transform: "scaleX(" + Math.min(1, b.subtotal / 1000) + ")",
              }}
            />
          </div>
        </div>
      </div>
      {lines.map((l) => (
        <div className="line" key={key(l)}>
          <Pint id={l.id} />
          <div>
            <h3>{menu[l.id].name}</h3>
            <div className="actions">
              <Size {...l} change={(size) => edit(l, { ...l, size })} />
              <Step line={l} change={(q) => edit(l, { ...l, q })} />
            </div>
            <button className="link" onClick={() => save(l)}>
              Move to favourites
            </button>
          </div>
          <div>
            <b>{money(unit(l.id, l.size).price * l.q)}</b>
            <button
              aria-label={"Remove " + menu[l.id].name}
              onClick={() => edit(l, { ...l, q: 0 })}
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      ))}
      <div className="actions">
        <button className="outline" onClick={offers}>
          <Ticket />
          {b.active ? b.active.code + " applied · Change" : "Choose a coupon"}
        </button>
        {b.active && <button onClick={clear}>Remove coupon</button>}
      </div>
    </>
  );
}
export function Offers({
  b,
  apply,
}: {
  b: Bill;
  apply: (code: string) => void;
}) {
  const [input, I] = useState(""),
    [error, E] = useState(""),
    [chosen, C] = useState(""),
    [copied, P] = useState("");
  function submit(v: string) {
    const o = b.offers.find((o) => o.code === v.trim().toUpperCase());
    if (!o || o.reason)
      return E(
        o?.reason ||
          "Unknown code. Check the spelling or choose an offer below.",
      );
    if (chosen) return;
    if (o === b.offers.find((d) => !d.reason)) celebrate();
    C(o.code);
    setTimeout(() => {
      if (location.hash === "#offers") apply(o.code);
    }, 320);
  }
  return (
    <>
      {b.count > 0 ? (
        <form
          className="actions"
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
        >
          <input
            aria-label="Coupon code"
            placeholder="Enter a code"
            value={input}
            onChange={(e) => {
              I(e.target.value);
              E("");
            }}
          />
          <button className="cta">Apply</button>
        </form>
      ) : (
        <div className="note">
          Your bag is empty. Add tubs to qualify for these deals.
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {[false, true]
        .filter((locked) => b.offers.some((o) => !!o.reason === locked))
        .map((locked) => (
          <section key={String(locked)}>
            <h2>
              {!b.count ? "All offers" : locked ? "Unavailable" : "Available"}
            </h2>
            {b.offers
              .filter((o) => !!o.reason === locked)
              .sort((a, c) =>
                b.count
                  ? 0
                  : Number(a.reason === "Offer expired") -
                      Number(c.reason === "Offer expired") || a.min - c.min,
              )
              .map((o, i) => (
                <div
                  className={"ticket " + (chosen === o.code ? "tear" : "")}
                  key={o.code}
                >
                  <div>
                    {!locked && !i && <strong>Best offer</strong>}
                    <h3>{o.title}</h3>
                    {!locked && <Scratch amount={o.paise / 100} />}
                    <small>On orders of {money(o.min)} or more</small>
                    <details>
                      <summary>Valid through {o.expires}</summary>One code per
                      order. Applies to discounted tubs before delivery. Ends at
                      midnight IST.
                    </details>
                    {o.reason && <b>{o.reason}</b>}
                  </div>
                  <div>
                    <button
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(o.code);
                          P(o.code);
                        } catch {
                          I(o.code);
                          E(
                            b.count
                              ? "Code entered above."
                              : "Copy unavailable. Use code " + o.code + ".",
                          );
                        }
                      }}
                    >
                      {copied === o.code ? "Copied" : o.code} <Copy size={14} />
                    </button>
                    <button
                      disabled={locked || !!chosen}
                      className="cta"
                      onClick={() => submit(o.code)}
                    >
                      {b.active?.code === o.code ? "Applied" : "Apply"}
                    </button>
                  </div>
                </div>
              ))}
          </section>
        ))}
    </>
  );
}
function Scratch({ amount }: { amount: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [open, reveal] = useState(false);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fff3e1";
    ctx.fillRect(0, 0, 340, 84);
    ctx.fillStyle = "#87091b";
    ctx.font = "bold 26px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Scratch for savings", 170, 52);
    ctx.globalCompositeOperation = "destination-out";
  }, []);
  return (
    <button
      className="scratch"
      aria-label={open ? "Save " + money(amount) : "Reveal savings"}
      onClick={() => reveal(true)}
    >
      Save {open ? <Amount value={amount} countUp /> : money(amount)}
      {!open && (
        <canvas
          aria-hidden="true"
          width={340}
          height={84}
          ref={canvas}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => {
            const c = e.currentTarget;
            if (!c.hasPointerCapture(e.pointerId)) return;
            const r = c.getBoundingClientRect(),
              ctx = c.getContext("2d")!;
            ctx.beginPath();
            ctx.arc(
              ((e.clientX - r.left) * 340) / r.width,
              ((e.clientY - r.top) * 84) / r.height,
              40,
              0,
              Math.PI * 2,
            );
            ctx.fill();
          }}
          onPointerUp={() => reveal(true)}
        />
      )}
    </button>
  );
}
