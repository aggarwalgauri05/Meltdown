import { MobileBar, Truck, Journey, useMagnet } from "./Effects";
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { ShoppingBag, Heart, ArrowLeft, Check } from "lucide-react";
import "@fontsource/caprasimo/latin-400.css";
import "@fontsource/bagel-fat-one/latin-400.css";
import "@fontsource/caveat/latin-700.css";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
import {
  bill,
  add,
  key,
  sample,
  money,
  menu,
  sizes,
  unit,
  type Line,
} from "./shop";
import { Counter, Stack } from "./Counter";
import { Bag, Summary, Offers } from "./Bag";
import { Checkout } from "./Checkout";
import { Home } from "./Home";
import "./extras.css";
type Receipt = {
  lines: Line[];
  date: string;
  id: string;
  eta: string;
  method: string;
  total: number;
};
type Store = { lines: Line[]; liked: number[]; code: string; order?: Receipt };
function read(): Store {
  try {
    const s = JSON.parse(localStorage.getItem("meltdown-v1") || "null");
    if (s && Array.isArray(s.lines) && Array.isArray(s.liked)) return s;
  } catch {}
  return { lines: [], liked: [], code: "" };
}
function go(to: string) {
  location.hash = to;
  window.scrollTo(0, 0);
}
function App() {
  useMagnet();
  const [data, set] = useState(read),
    [page, route] = useState(location.hash.slice(1)),
    [reset, bump] = useState(0),
    [notice, tell] = useState<{ msg: string; undo?: Store }>({ msg: "" });
  const { lines, liked, order, code } = data,
    b = bill(lines, code);
  useEffect(() => {
    try {
      localStorage.setItem("meltdown-v1", JSON.stringify(data));
    } catch {}
  }, [data]);
  useEffect(() => {
    const change = () => {
      route(location.hash.slice(1));
      tell({ msg: "" });
      window.scrollTo(0, 0);
      document.querySelector("main")?.focus({ preventScroll: true });
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (!notice.msg) return;
    const t = setTimeout(() => tell({ msg: "" }), 4000);
    return () => clearTimeout(t);
  }, [notice]);
  function edit(old: Line, next: Line, save = false) {
    let updated = lines.filter((l) => key(l) !== key(old));
    if (next.q) {
      if (next.q < old.q && old.size === next.size)
        updated = lines.map((l) => (key(l) === key(old) ? next : l));
      else updated = add(updated, next);
    }
    const removed = !!code && !bill(updated, code).active;
    set({
      ...data,
      lines: updated,
      code: removed ? "" : code,
      liked: save ? [...new Set([...liked, old.id])] : liked,
    });
    tell({
      msg:
        (next.q ? "" : save ? "Saved to favourites" : "Tub removed") +
        (removed ? " Coupon no longer applies." : ""),
      undo: !next.q ? data : undefined,
    });
  }
  function shop() {
    bump((x) => x + 1);
    go("shop");
  }
  function finish(method: string, slot: string) {
    const now = new Date(),
      eta = new Date(now);
    eta.setDate(now.getDate() + 1);
    set({
      ...data,
      lines: [],
      code: "",
      order: {
        method,
        lines,
        total: b.total,
        date: now.toLocaleString("en-IN"),
        id: "MLT-" + Date.now().toString().slice(-7),
        eta:
          eta.toLocaleDateString("en-IN", { day: "numeric", month: "long" }) +
          ", " +
          slot,
      },
    });
    go("success");
  }
  const checkout = page === "checkout",
    offers = page === "offers",
    saved = page === "saved";
  const landing = !page || ["home", "factory", "reviews"].includes(page);
  useEffect(() => {
    if (page === "factory" || page === "reviews")
      document.getElementById(page)?.scrollIntoView();
  }, [page]);
  function section(id: string) {
    if (page === id) document.getElementById(id)?.scrollIntoView();
    else go(id);
  }
  return (
    <>
      <header>
        <div className="shell">
          <button
            className="logo"
            aria-label="Meltdown home"
            onClick={() => go("home")}
          >
            Meltdown
          </button>
          <nav>
            <button
              aria-current={page === "shop" ? "page" : undefined}
              className="flavours"
              onClick={shop}
            >
              Flavours
            </button>
            <button
              className="deskNav"
              aria-current={page === "factory" ? "location" : undefined}
              onClick={() => section("factory")}
            >
              The factory
            </button>
            <button
              className="deskNav"
              aria-current={page === "reviews" ? "location" : undefined}
              onClick={() => section("reviews")}
            >
              Reviews
            </button>
            <button
              aria-current={page === "offers" ? "page" : undefined}
              onClick={() => go("offers")}
            >
              Offers
            </button>
            <button
              aria-label="Favourites"
              onClick={() => (saved ? shop() : go("saved"))}
            >
              <Heart fill={saved ? "currentColor" : "none"} />
            </button>
            <button className="outline" onClick={() => go("bag")}>
              <ShoppingBag size={21} />{" "}
              <span aria-live="polite">Bag ({b.count})</span>
            </button>
          </nav>
        </div>
      </header>
      <main
        key={landing ? "landing" : page}
        className={landing ? "" : "shell"}
        tabIndex={-1}
      >
        {landing ? (
          <Home
            shop={shop}
            buy={(id, size) => {
              set({ ...data, lines: add(lines, { id, size, q: 1 }) });
              go("bag");
            }}
          />
        ) : page === "success" && order ? (
          <section className="receipt">
            <Journey stage={2} />
            <Truck />
            <div className="unfold">
              <div className="mini">
                <Stack lines={order.lines} />
              </div>
              <strong>
                <Check /> Order confirmed
              </strong>
              <h1>Sweet success!</h1>
              <p>
                {order.id} · {order.date}
              </p>
              <h3>
                {order.method === "Cash on delivery"
                  ? "Due on delivery"
                  : "Paid"}{" "}
                {money(order.total)} · {order.method}
              </h3>
              <p>Arriving {order.eta}</p>
              {order.lines.map((l) => (
                <div className="receiptLine" key={key(l)}>
                  <span>
                    {menu[l.id].name} · {sizes[l.size]} × {l.q}
                  </span>
                  {money(unit(l.id, l.size).price * l.q)}
                </div>
              ))}
              <button className="cta" onClick={shop}>
                Continue shopping
              </button>
              <button onClick={() => window.print()}>Print or save PDF</button>
            </div>
          </section>
        ) : ["bag", "checkout", "offers"].includes(page) ? (
          <section className="inner">
            {!offers && lines.length > 0 && (
              <Journey stage={checkout ? 1 : 0} />
            )}
            <button
              className="back"
              onClick={() => go(page === "bag" ? "shop" : "bag")}
            >
              <ArrowLeft size={19} />
              {page === "bag" ? "Back to flavours" : "Back to bag"}
            </button>
            <h1>
              {checkout ? "Checkout." : offers ? "Sweet deals." : "Your bag."}
            </h1>
            {!lines.length && !offers ? (
              <div className="empty">
                <div className="mini">
                  <Stack lines={[]} />
                </div>
                <h2>Just the cone for now.</h2>
                <p>Pick a flavour to start your stack.</p>
                <button className="cta" onClick={shop}>
                  Explore flavours
                </button>
              </div>
            ) : (
              <div className="columns">
                <section>
                  {checkout ? (
                    <Checkout total={b.total} finish={finish} />
                  ) : offers ? (
                    <Offers
                      b={b}
                      apply={(code) => {
                        set({ ...data, code });
                        go("bag");
                      }}
                    />
                  ) : (
                    <Bag
                      lines={lines}
                      b={b}
                      edit={edit}
                      offers={() => go("offers")}
                      clear={() => set({ ...data, code: "" })}
                      save={(l) => edit(l, { ...l, q: 0 }, true)}
                    />
                  )}
                </section>
                {!lines.length ? (
                  <aside>
                    <h2>Pick your deal</h2>
                    <p>
                      Browse the offers now. Add tubs to meet a minimum, then
                      apply one code per order.
                    </p>
                    <button className="cta" onClick={shop}>
                      Explore flavours
                    </button>
                  </aside>
                ) : (
                  <Summary
                    lines={lines}
                    b={b}
                    checkout={
                      !checkout && !offers ? () => go("checkout") : undefined
                    }
                  />
                )}
              </div>
            )}
          </section>
        ) : (
          <Counter
            key={reset + page}
            lines={lines}
            total={b.total}
            saved={saved}
            liked={liked}
            heart={(id) =>
              set({
                ...data,
                liked: liked.includes(id)
                  ? liked.filter((x) => x !== id)
                  : [...liked, id],
              })
            }
            shop={shop}
            open={() => {
              if (!lines.length) set({ ...data, lines: sample });
              go("bag");
            }}
            put={(l) => edit(l, l)}
          />
        )}
      </main>
      {!checkout && (
        <MobileBar page={landing ? "home" : page} count={b.count} />
      )}
      <footer className={checkout ? "credit checkoutCredit" : "credit"}>
        Made with ❤️ by Gauri
      </footer>
      {notice.msg && (
        <div className="toast" role="status">
          {notice.msg}
          {notice.undo && (
            <button
              onClick={() => {
                set(notice.undo!);
                tell({ msg: "" });
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
