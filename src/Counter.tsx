import { fly } from "./Effects";
import { descriptions } from "./shop";
import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  Heart,
  Plus,
  Minus,
  Search,
  ArrowUpDown,
  X,
} from "lucide-react";
import { menu, unit, money, sizes, bill, sample, key, type Line } from "./shop";
import cone from "./assets/cone.webp";
const images = import.meta.glob("./assets/*.webp", {
  eager: true,
  import: "default",
}) as Record<string, string>;
const art = (id: number, type = "t") =>
  images["./assets/" + type + id + ".webp"];
export function Pint({ id }: { id: number }) {
  return <img className="pint" src={art(id)} alt="" />;
}
export function Stack({ lines }: { lines: Line[] }) {
  const ids = lines
    .flatMap((l) => Array(Math.min(3, l.q)).fill(l.id))
    .slice(-3);
  return (
    <div
      className="stack"
      role="img"
      aria-label={"Cone preview: " + ids.map((i) => menu[i].name).join(", ")}
    >
      <img className="waffle" src={cone} alt="" />
      {ids.map((id, i) => (
        <img
          key={i + "-" + id}
          className={"scoop scoop" + i}
          src={art(id, "s")}
          alt=""
        />
      ))}
    </div>
  );
}
export function Size({
  id,
  size,
  change,
}: {
  id: number;
  size: number;
  change: (v: number) => void;
}) {
  return (
    <select
      className="size"
      aria-label={menu[id].name + " size"}
      value={size}
      onChange={(e) => change(+e.target.value)}
    >
      {sizes.map((s, i) => (
        <option value={i} key={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
export function Step({
  line,
  change,
}: {
  line: Line;
  change: (q: number) => void;
}) {
  const name = menu[line.id].name;
  return (
    <div className="step">
      <button
        aria-label={"Decrease " + name}
        onClick={() => change(line.q - 1)}
      >
        <Minus size={17} />
      </button>
      {line.q}
      <button
        aria-label={"Increase " + name}
        onClick={() => change(line.q + 1)}
      >
        <Plus size={17} />
      </button>
    </div>
  );
}
type Props = {
  lines: Line[];
  total: number;
  liked: number[];
  heart: (id: number) => void;
  saved: boolean;
  shop: () => void;
  open: () => void;
  put: (l: Line) => void;
};
export function Counter({
  lines,
  total,
  liked,
  heart,
  saved,
  shop,
  open,
  put,
}: Props) {
  const [view, previewTub] = useState<number | null>(null);
  const [variants, set] = useState<Record<number, number>>({}),
    [filter, F] = useState("All"),
    [query, Q] = useState(""),
    [search, S] = useState(false),
    [sort, O] = useState("Popular"),
    [loading, L] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => L(false), 350);
    return () => clearTimeout(t);
  }, []);
  const list = menu
    .map((p, id) => {
      const size = variants[id] || 0;
      return { ...p, id, size, ...unit(id, size) };
    })
    .filter(
      (p) =>
        (!saved || liked.includes(p.id)) &&
        (filter === "All" || p.tags.includes(filter)) &&
        ("meltdown " + p.name)
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Discount"
        ? b.discount - a.discount
        : sort === "Price ↑"
          ? a.price - b.price
          : sort === "Price ↓"
            ? b.price - a.price
            : 0,
    );
  const preview = lines.length ? lines : sample;
  return (
    <div className="counter">
      <section className="stage">
        <div className="arch">
          <span className="hand">
            {lines.length
              ? bill(lines).count > 3
                ? "Top three"
                : "Your stack"
              : "Try our trio"}
            <svg viewBox="0 0 90 60" aria-hidden="true">
              <path
                d="M8 4 Q9 41 78 48 M61 35L80 48 59 55"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="3"
              />
            </svg>
          </span>
          <i className="spark">✧</i>
          <i className="spark two">✦</i>
          <Stack lines={preview} />
          <button
            className="cta"
            aria-label={
              lines.length
                ? undefined
                : "Add trio of strawberry, chocolate and pistachio, 125 ml each for ₹927"
            }
            onClick={open}
          >
            {lines.length ? "View bag" : "Add trio"}{" "}
            <b>{money(lines.length ? total : bill(sample).subtotal)}</b>
            <ArrowRight />
          </button>
        </div>
      </section>
      <section className="catalog">
        <h1>{saved ? "Your favourites." : "Scoop your mood."}</h1>
        <div className="controls">
          {search ? (
            <div className="search">
              <input
                aria-label="Search flavours"
                placeholder="Find your flavour"
                autoFocus
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
              <button
                aria-label="Close search"
                onClick={() => {
                  Q("");
                  S(false);
                }}
              >
                <X />
              </button>
            </div>
          ) : (
            <>
              <div className="chips">
                {["All", "Fruity", "Chocolate", "Vegan"].map((c) => (
                  <button
                    key={c}
                    aria-pressed={filter === c}
                    onClick={() => F(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <button aria-label="Search flavours" onClick={() => S(true)}>
                <Search size={21} />
              </button>
            </>
          )}
          <label className="sort">
            <ArrowUpDown size={21} />
            <select
              aria-label="Sort flavours"
              value={sort}
              onChange={(e) => O(e.target.value)}
            >
              {["Popular", "Price ↑", "Price ↓", "Discount"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        {sort !== "Popular" && (
          <button className="clear" onClick={() => O("Popular")}>
            {sort} <X size={15} />
          </button>
        )}
        {loading ? (
          <div role="status" className="loader">
            <img src={art(lines.at(-1)?.id ?? 0, "s")} alt="" />
            Scooping…
          </div>
        ) : !list.length ? (
          <div className="empty">
            <h2>
              {saved && !liked.length ? "Save a scoop." : "No flavours found."}
            </h2>
            <p>
              {saved && !liked.length
                ? "Tap a heart to keep a favourite here."
                : "Try a different flavour or clear your filters."}
            </p>
            <button className="cta" onClick={shop}>
              All flavours
            </button>
          </div>
        ) : (
          list.map((p) => {
            const line = lines.find((l) => key(l) === key({ ...p, q: 1 }));
            return (
              <article key={p.id} className="flavour">
                <div className="image">
                  <button
                    className="zoomTub"
                    aria-label={"View " + p.name}
                    onClick={() => previewTub(p.id)}
                  >
                    <Pint id={p.id} />
                  </button>
                  <button
                    className="heart"
                    aria-label={"Save " + p.name}
                    aria-pressed={liked.includes(p.id)}
                    onClick={() => heart(p.id)}
                  >
                    <Heart
                      size={18}
                      fill={liked.includes(p.id) ? "currentColor" : "none"}
                    />
                  </button>
                </div>
                <div className="name">
                  <small>Meltdown</small>
                  <h2>
                    <button
                      className="nameLink"
                      onClick={() => previewTub(p.id)}
                    >
                      {p.name}
                    </button>
                  </h2>
                </div>
                <Size {...p} change={(n) => set({ ...variants, [p.id]: n })} />
                <div className="price">
                  <b>{money(p.price)}</b>
                  <small>
                    <del>{money(p.mrp)}</del> {p.discount}% off
                  </small>
                </div>
                {line ? (
                  <Step line={line} change={(q) => put({ ...line, q })} />
                ) : (
                  <button
                    className="plus"
                    aria-label={"Add " + p.name}
                    onClick={(e) => {
                      fly(e.currentTarget, art(p.id, "s"));
                      put({ id: p.id, size: p.size, q: 1 });
                    }}
                  >
                    <Plus />
                  </button>
                )}
              </article>
            );
          })
        )}
      </section>
      {view !== null && (
        <QuickView
          id={view}
          initial={variants[view] || 0}
          close={() => previewTub(null)}
          choose={(size) => {
            set({ ...variants, [view]: size });
            const q =
              lines.find((l) => l.id === view && l.size === size)?.q || 0;
            put({ id: view, size, q: q + 1 });
          }}
        />
      )}
    </div>
  );
}
const ingredients = [
  "Strawberries, cream, milk, sugar",
  "Pistachios, cream, milk, sugar, salt",
  "Cocoa, chocolate, milk, cream, sugar",
  "Mango, water, sugar, lime",
  "Vanilla bean, milk, cream, sugar",
  "Blueberries, water, sugar, lemon",
  "Coffee, milk, cream, sugar",
  "Mint, dark chocolate, cream, milk, sugar",
  "Lemon juice, zest, water, sugar",
  "Raspberries, water, sugar",
  "Chocolate cookies, vanilla, cream, milk",
  "Caramel, butter, salt, cream, milk",
];
function QuickView({
  id,
  initial,
  choose,
  close,
}: {
  id: number;
  initial: number;
  choose: (size: number) => void;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [size, set] = useState(initial);
  const p = menu[id],
    u = unit(id, size);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="quick"
      aria-labelledby="flavourName"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="quickBody">
        <button className="dismiss" aria-label="Close preview" onClick={close}>
          <X />
        </button>
        <div className="displayTub" style={{ background: p.color }}>
          <img alt="" className="floatScoop" src={art(id, "s")} />
          <Pint id={id} />
          <img alt="" className="topping" src={art(id, "i")} />
          <img alt="" className="topping left" src={art(id, "i")} />
          <span>✦</span>
          <span>✧</span>
        </div>
        <div className="tasting">
          <small>Meltdown · {p.tags}</small>
          <h2 id="flavourName">{p.name}</h2>
          <p>{descriptions[id]}</p>
          <b>What’s inside</b>
          <p>{ingredients[id]}.</p>
          <div className="chips">
            {sizes.map((v, i) => (
              <button key={v} aria-pressed={size === i} onClick={() => set(i)}>
                {v}
              </button>
            ))}
          </div>
          <p>
            <del>{money(u.mrp)}</del> · {u.discount}% off
          </p>
          <button
            className="cta"
            onClick={(e) => {
              fly(e.currentTarget, art(id, "s"));
              ref.current?.close();
              choose(size);
              close();
            }}
          >
            Add to bag · {money(u.price)}
          </button>
        </div>
      </div>
    </dialog>
  );
}
