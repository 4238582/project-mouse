// Car search used by the phone agent (Fish AI). Pure code, no database: see carLookup in index.js.
// Only what a shopper can already see on the dealership website may leave here. Never add cost,
// notes, buyer details, VIN or who sold it.

const plain = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const squash = (s) => plain(s).replace(/ /g, "");
const num = (v) => {
  if (typeof v === "number") return v > 0 ? v : null;
  const n = parseInt(String(v ?? "").replace(/[.,]\d{1,2}$/, "").replace(/\D/g, ""), 10);
  return n > 0 ? n : null;
};

const BODY = {
  suv: "suv", vus: "suv", crossover: "suv", multisegment: "suv",
  truck: "truck", pickup: "truck", camion: "truck", camionnette: "truck",
  sedan: "sedan", berline: "sedan", car: "", auto: "", voiture: "",
  hatchback: "hatchback", hayon: "hatchback", minivan: "minivan", van: "minivan", fourgonnette: "minivan",
  coupe: "coupe", convertible: "convertible", decapotable: "convertible",
};
const MAKE = { vw: "volkswagen", chevy: "chevrolet", mercedes: "mercedesbenz" };

function forSale(car, deleted) {
  return !!car && !car.sold && !car.delivered && !car.binnedAt && car.published !== false && !deleted.has(String(car.id));
}

function condition(car) {
  if (/^new$/i.test(car.condition || "") || /neuf/i.test(car.stock || "")) return "new";
  return /^demo/i.test(car.condition || "") ? "demo" : "used";
}

function publicCar(car) {
  const price = car.priceMode === "call" ? null : num(car.price);
  const out = {
    stock: String(car.stock || ""), year: num(car.year), make: car.make || "", model: car.model || "",
    trim: car.trim || undefined, condition: condition(car), body: car.bodyStyle || undefined,
    km: num(car.odometer) ?? undefined, color: car.exteriorColor || undefined,
    transmission: { auto: "automatic", man: "manual" }[plain(car.transmission)] || car.transmission || undefined,
    drivetrain: car.drivetrain || undefined, fuel: car.fuelType || undefined,
    price: price ?? "not listed, confirm on the call back",
  };
  const was = num(car.origPrice);
  if (price && was && was > price) out.price_before = was;
  return out;
}

function searchCars(cars, deletedIds, q = {}) {
  // Fish sends a detail the client never gave as "" or as the unfilled blank "{{make}}": both mean "not asked".
  q = Object.fromEntries(Object.entries(q).filter(([, v]) => !/^\s*(\{\{.*\}\}|null|undefined|any|not given)?\s*$/i.test(String(v ?? ""))));
  const deleted = new Set((deletedIds || []).map(String));
  const pool = (cars || []).filter((c) => forSale(c, deleted));
  const make = MAKE[squash(q.make)] || squash(q.make);
  // "Hyundai Elantra" sent as the model still finds the Elantra.
  let model = squash(q.model);
  if (make && model.startsWith(make) && model !== make) model = model.slice(make.length);
  const bodyKey = squash(q.body);
  const body = bodyKey in BODY ? BODY[bodyKey] : bodyKey;
  const stock = squash(q.stock);
  const cond = /^(new|neuf|neuve)/.test(plain(q.condition)) ? "new" : /^(used|usage|occasion|pre)/.test(plain(q.condition)) ? "used" : "";
  const minYear = num(q.min_year), maxYear = num(q.max_year), maxPrice = num(q.max_price), maxKm = num(q.max_km);

  const wanted = (c) =>
    (!stock || squash(c.stock) === stock) &&
    (!make || squash(c.make) === make) &&
    (!model || (squash(c.make) + squash(c.model) + squash(c.trim)).includes(model)) &&
    (!body || squash(c.bodyStyle) === body);
  const fits = (c) =>
    (!cond || (cond === "new") === (condition(c) === "new")) &&
    (!minYear || num(c.year) >= minYear) && (!maxYear || (num(c.year) && num(c.year) <= maxYear)) &&
    (!maxPrice || (num(c.price) && c.priceMode !== "call" && num(c.price) <= maxPrice)) &&
    (!maxKm || condition(c) === "new" || (num(c.odometer) && num(c.odometer) <= maxKm));

  const order = (a, b) => (num(b.year) || 0) - (num(a.year) || 0) || (num(a.price) || 1e9) - (num(b.price) || 1e9);
  const kind = pool.filter(wanted).sort(order);
  const exact = kind.filter(fits);
  const result = { found: exact.length, cars: exact.slice(0, 5).map(publicCar) };
  // Right car, wrong budget/year/km: say so instead of "we have none".
  if (!exact.length && kind.length) result.close_matches = kind.slice(0, 3).map(publicCar);
  result.note = exact.length ? "Mention one or two cars. Say availability is confirmed on the call back."
    : kind.length ? "Nothing fits every request. The close matches miss at least one of them, so say which."
      : "Nothing like that in stock right now. Do not invent one. Offer to check and call back.";
  return result;
}

module.exports = { searchCars, publicCar };
