import { useEffect, useState } from "react";
import { cod, money } from "./shop";
const saved = [
  "Mira Demo",
  "9876500000",
  "12 Sample Lane, Indiranagar",
  "Bengaluru",
  "560038",
];
const labels = ["Name", "Mobile number", "Street address", "City", "PIN code"];
const methods = ["UPI", "Card", "Net banking", "Cash on delivery"];
const banks = [
  "Axis Bank",
  "HDFC",
  "ICICI",
  "SBI",
  "Bank of Baroda",
  "Canara Bank",
  "Kotak",
  "Punjab National Bank",
  "Union Bank",
  "Yes Bank",
];
const cards = ["4111111111111111", "5555555555554444", "6070000000000000"];
const networks = ["Visa", "Mastercard", "RuPay"];
const slots = ["10 am – 1 pm", "2 pm – 5 pm", "6 pm – 9 pm"];
export function Checkout({
  total,
  finish,
}: {
  total: number;
  finish: (m: string, slot: string) => void;
}) {
  const [address, set] = useState(saved),
    [edit, open] = useState(false),
    [slot, select] = useState(slots[0]);
  const [method, choose] = useState(0),
    [app, A] = useState(""),
    [upi, U] = useState(""),
    [bank, B] = useState(""),
    [num, N] = useState(""),
    [expiry, E] = useState(""),
    [cvv, V] = useState(""),
    [name, H] = useState("");
  const [flip, turn] = useState(false);
  const [busy, wait] = useState(false),
    [failed, F] = useState(false);
  const errors = address.map((v, i) =>
    i === 1
      ? !/^[6-9]\d{9}$/.test(v)
        ? "Enter a 10-digit mobile number."
        : ""
      : i === 4
        ? !/^[1-9]\d{5}$/.test(v)
          ? "Enter a 6-digit PIN code."
          : ""
        : v.trim().length < 2
          ? "Enter your " + labels[i].toLowerCase() + "."
          : "",
  );
  const validID = /^[a-z0-9][a-z0-9._-]+@[a-z][a-z0-9]+$/i.test(upi);
  const valid = [
    app || validID,
    cards.includes(num) &&
      expiry === "12/39" &&
      cvv === "123" &&
      name === "DEMO USER",
    bank,
    cod(total),
  ][method];
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => {
      if (method === 0 && upi.toLowerCase() === "fail@upi") {
        wait(false);
        F(true);
      } else
        finish(
          [app || "UPI", networks[cards.indexOf(num)], bank, methods[3]][
            method
          ],
          slot,
        );
    }, 1250);
    return () => clearTimeout(timer);
  }, [busy]);
  return (
    <fieldset disabled={busy}>
      <h2>Delivery</h2>
      <small>Demo only. Use fictional details.</small>
      {edit ? (
        <div>
          {address.map((v, i) => (
            <label key={i}>
              {labels[i]}
              <input
                value={v}
                onChange={(e) =>
                  set(address.map((x, j) => (i === j ? e.target.value : x)))
                }
              />
              <small>{errors[i]}</small>
            </label>
          ))}
          <button
            className="outline"
            disabled={errors.some(Boolean)}
            onClick={() => open(false)}
          >
            Use address
          </button>
          <button
            onClick={() => {
              set(saved);
              open(false);
            }}
          >
            Use saved address
          </button>
        </div>
      ) : (
        <div className="address">
          <b>{address[0]}</b>
          <p>{address.slice(1).join(", ")}</p>
          <button className="link" onClick={() => open(true)}>
            Change
          </button>{" "}
          <button
            className="link"
            onClick={() => {
              set(labels.map(() => ""));
              open(true);
            }}
          >
            Add address
          </button>
        </div>
      )}
      <label>
        Delivery tomorrow
        <select value={slot} onChange={(e) => select(e.target.value)}>
          {slots.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <h2>Payment</h2>
      <div className="chips">
        {methods.map((m, i) => (
          <button
            key={m}
            aria-pressed={i === method}
            onClick={() => {
              choose(i);
              F(false);
            }}
            disabled={i === 3 && !cod(total)}
          >
            {m}
          </button>
        ))}
      </div>
      {!cod(total) && (
        <small>Cash on delivery is available below ₹5,000.</small>
      )}
      {method === 0 ? (
        <>
          <div className="chips">
            {["Google Pay", "PhonePe", "Paytm"].map((a) => (
              <button
                key={a}
                aria-pressed={app === a}
                onClick={() => {
                  A(a);
                  U("");
                  F(false);
                }}
              >
                <span
                  aria-hidden="true"
                  className={
                    "brandMark " +
                    (a === "Google Pay"
                      ? "gpay"
                      : a === "PhonePe"
                        ? "phonepe"
                        : "paytm")
                  }
                >
                  {a === "Google Pay" ? "G" : a === "PhonePe" ? "पे" : "paytm"}
                </span>
                {a}
              </button>
            ))}
          </div>
          <label>
            Or use a demo UPI ID
            <input
              value={upi}
              placeholder="demo@upi"
              onChange={(e) => {
                U(e.target.value.trim());
                A("");
                F(false);
              }}
            />
          </label>
          <small>
            {upi && !validID
              ? "Use the format demo@upi."
              : "To test a declined payment, enter fail@upi."}
          </small>
        </>
      ) : method === 1 ? (
        <>
          <p>
            Only the test values below are accepted. Choose a card to fill them
            in.
          </p>
          <div className="demoCard" aria-hidden="true">
            <div className={flip ? "plastic flipped" : "plastic"}>
              <div className="front">
                <div>
                  Meltdown{" "}
                  <span>
                    {num
                      ? networks[cards.findIndex((c) => c.startsWith(num))]
                      : "Demo card"}
                  </span>
                </div>
                <i />
                <b>{num.padEnd(16, "•").match(/.{4}/g)?.join(" ")}</b>
                <div>
                  {name || "DEMO USER"}
                  <span>{expiry || "MM/YY"}</span>
                </div>
              </div>
              <div className="reverse">
                <div />
                <p>Test CVV　{cvv || "•••"}</p>Demo only
              </div>
            </div>
          </div>
          {cards.map((n, i) => (
            <button
              key={n}
              onClick={() => {
                N(n);
                E("12/39");
                V("123");
                H("DEMO USER");
              }}
            >
              {networks[i]} •••• {n.slice(-4)}
            </button>
          ))}
          <label>
            Test number{" "}
            {num && networks[cards.findIndex((c) => c.startsWith(num))]}
            <input
              autoComplete="off"
              inputMode="numeric"
              placeholder="4111 1111 1111 1111"
              value={num.replace(/(\d{4})(?=\d)/g, "$1 ")}
              onChange={(e) => {
                const n = e.target.value.replace(/\D/g, "");
                if (cards.some((c) => c.startsWith(n))) N(n);
              }}
            />
          </label>
          {[
            ["Expiry MM/YY", expiry, "12/39"],
            ["Test CVV", cvv, "123"],
            ["Name", name, "DEMO USER"],
          ].map(([title, v, demo], i) => (
            <label key={title}>
              {title}
              <input
                autoComplete="off"
                onFocus={() => turn(i === 1)}
                onBlur={() => turn(false)}
                placeholder={demo}
                value={v}
                onChange={(e) => {
                  let val = e.target.value.toUpperCase();
                  if (!i) val = val.replace(/^(\d\d)(\d)/, "$1/$2");
                  if (demo.startsWith(val)) [E, V, H][i](val);
                }}
              />
            </label>
          ))}
        </>
      ) : method === 2 ? (
        <>
          <div className="chips">
            {banks.slice(0, 4).map((b) => (
              <button key={b} onClick={() => B(b)} aria-pressed={bank === b}>
                {b}
              </button>
            ))}
          </div>
          <label>
            All banks
            <select value={bank} onChange={(e) => B(e.target.value)}>
              <option value="">Select bank</option>
              {banks.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
        </>
      ) : (
        <p>Pay when your order arrives.</p>
      )}
      {failed && (
        <p role="alert">
          Payment declined. Your bag is safe. Try demo@upi or another method.
        </p>
      )}
      {busy && (
        <div role="status" className="processing">
          <div>
            Meltdown<b>Preparing your order…</b>
          </div>
        </div>
      )}
      <div className="pay">
        <button
          className="mobile"
          onClick={() => document.querySelector("aside")?.scrollIntoView()}
        >
          Summary
        </button>
        <button
          className="cta"
          disabled={!valid || edit || busy}
          onClick={() => wait(true)}
        >
          {busy ? "Processing… " : method === 3 ? "Place order · " : "Pay "}
          {money(total)}
        </button>
      </div>
    </fieldset>
  );
}
