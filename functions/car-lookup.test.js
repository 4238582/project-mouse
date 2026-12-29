// Run: node --test functions/car-lookup.test.js
const test = require("node:test");
const assert = require("node:assert");
const { searchCars } = require("./car-lookup");

const car = (o) => ({ id: Math.random(), stock: "X1", year: "2020", make: "Hyundai", model: "Elantra", bodyStyle: "Sedan", odometer: "50000", price: "20000", ...o });

test("finds a car by make, model and French body type", () => {
  const cars = [car({ stock: "A" }), car({ stock: "B", model: "Santa Fe Sport", bodyStyle: "SUV" })];
  assert.equal(searchCars(cars, [], { model: "Hyundai Elantra", make: "hyundai" }).cars[0].stock, "A");
  assert.equal(searchCars(cars, [], { model: "santa-fe" }).cars[0].stock, "B");
  assert.equal(searchCars(cars, [], { body: "VUS" }).found, 1);
});

test("hides sold, delivered, binned, deleted and unpublished cars", () => {
  const cars = [car({ sold: true }), car({ delivered: true }), car({ binnedAt: 1 }), car({ published: false }), car({ id: 7 })];
  assert.equal(searchCars(cars, ["7"], {}).found, 0);
});

test("never leaks private fields", () => {
  const text = JSON.stringify(searchCars([car({ cost: 111, notes: "secret", buyerName: "Bob", buyerPhone: "819", vin: "VIN9", soldBy: { name: "Z" }, d2cEditUrl: "admin", marketPrice: 222 })], [], {}));
  for (const bad of ["111", "secret", "Bob", "819", "VIN9", "admin", "222"]) assert.ok(!text.includes(bad), bad);
});

test("over budget gives close matches, not an exact match", () => {
  const r = searchCars([car()], [], { model: "elantra", max_price: "15 000 $" });
  assert.equal(r.found, 0);
  assert.equal(r.close_matches.length, 1);
});

test("a missing price is never shown as 0 and never fits a budget", () => {
  const cars = [car({ price: "" })];
  assert.match(String(searchCars(cars, [], {}).cars[0].price), /not listed/);
  assert.equal(searchCars(cars, [], { max_price: 30000 }).found, 0);
});

test("nothing in stock says so, and at most 5 cars come back", () => {
  assert.match(searchCars([car()], [], { make: "Ferrari" }).note, /Do not invent/);
  const r = searchCars(Array.from({ length: 9 }, () => car()), [], {});
  assert.equal(r.found, 9);
  assert.equal(r.cars.length, 5);
});

test("blanks the phone agent left unfilled are ignored", () => {
  const q = { make: "Hyundai", model: "{{model}}", body: "", max_price: "{{max_price}}", condition: null, stock: "any" };
  assert.equal(searchCars([car(), car({ make: "Kia" })], [], q).found, 1);
});
