export const sizes = ["125 ml", "250 ml", "500 ml"];
function tub(
  name: string,
  price: number,
  mrp: number,
  tags: string,
  color: string,
) {
  return { name, price, mrp, tags, color };
}
export const menu = [
  tub("Strawberry Breakdown", 299, 349, "Fruity", "#ffa1ab"),
  tub("Pistachio Panic", 329, 399, "Nutty", "#b6ce81"),
  tub("Chocolate Therapy", 299, 375, "Chocolate", "#9e6248"),
  tub("Mango Mayhem", 249, 299, "Fruity Vegan", "#ffb533"),
  tub("Vanilla Vice", 219, 249, "Classics", "#ffe5ae"),
  tub("Berry Rush", 279, 349, "Fruity Vegan", "#ba9cd8"),
  tub("Coffee Crush", 259, 299, "Classics", "#ab7759"),
  tub("Mint Chip", 299, 359, "Chocolate", "#99dfbc"),
  tub("Lemon Pop", 199, 249, "Fruity Vegan", "#ffdb63"),
  tub("Raspberry Riot", 269, 319, "Fruity Vegan", "#e55987"),
  tub("Cookie Crush", 319, 399, "Chocolate", "#e7d5c8"),
  tub("Salted Caramel", 279, 329, "Classics", "#e09a4f"),
];
export type Line = { id: number; size: number; q: number };
export const sample = [0, 2, 1].map((id) => ({ id, size: 0, q: 1 }));
export const money = (v: number) =>
  "₹" +
  v.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2,
  });
export function unit(id: number, size: number) {
  const p = menu[id],
    price = p.price + [0, 160, 440][size],
    mrp = p.mrp + [0, 220, 600][size];
  return { price, mrp, discount: Math.round((1 - price / mrp) * 100) };
}
export const key = (l: Line) => l.id + "-" + l.size;
export function add(lines: Line[], item: Line) {
  const found = lines.find((l) => key(l) === key(item));
  return found
    ? lines.map((l) => (l === found ? { ...l, q: l.q + item.q } : l))
    : [...lines, item];
}
function offer(
  code: string,
  min: number,
  cap: number,
  percent = 0,
  expires = "2030-12-31",
) {
  return {
    code,
    min,
    cap,
    percent,
    expires,
    title: percent
      ? percent + "% off up to " + money(cap)
      : money(cap) + " off",
  };
}
const coupons = [
  offer("SCOOP10", 199, 100, 10),
  offer("MELT150", 699, 150),
  offer("CHILL20", 799, 300, 20),
  offer("PARTY500", 1999, 500),
  offer("FREEZE25", 2999, 1250, 25),
  offer("SUMMER", 499, 199, 0, "2024-06-30"),
];
export const delivery = (subtotal: number) =>
  subtotal > 0 && subtotal <= 999 ? 49 : 0;
export const cod = (total: number) => total < 5000;
export function bill(lines: Line[], code = "") {
  const sum = (field: "price" | "mrp") =>
    lines.reduce((s, l) => s + unit(l.id, l.size)[field] * l.q, 0);
  const subtotal = sum("price"),
    mrp = sum("mrp"),
    fee = delivery(subtotal);
  const offers = coupons
    .map((c) => ({
      ...c,
      reason:
        Date.now() > Date.parse(c.expires + "T23:59:59.999+05:30")
          ? "Offer expired"
          : subtotal < c.min
            ? "Add " + money(c.min - subtotal) + " more to unlock"
            : "",
      paise: c.percent
        ? Math.min(subtotal * c.percent, c.cap * 100)
        : c.cap * 100,
    }))
    .sort((a, b) => b.paise - a.paise);
  const active = offers.find((c) => c.code === code && !c.reason),
    saving = active?.paise ?? 0;
  return {
    subtotal,
    mrp,
    fee,
    active,
    offers,
    saving: saving / 100,
    total: ((subtotal + fee) * 100 - saving) / 100,
    count: lines.reduce((s, l) => s + l.q, 0),
  };
}
export type Bill = ReturnType<typeof bill>;

export const descriptions = [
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
