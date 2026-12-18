import test from "node:test";
import assert from "node:assert/strict";
import { searchCatalogue } from "../lib/food-catalogue.js";

test("common ingredients and aliases lead with plain food", () => {
  for (const [term, expected] of Object.entries({
    banana: "Banana, raw", rice: "Rice, white, cooked, no added fat",
    eggs: "Egg, whole, boiled or poached", bhindi: "Okra, raw",
    curd: "Yogurt, plain, whole milk", "banana split": "Banana split",
  })) {
    assert.equal(searchCatalogue(term)[0]?.name, expected);
  }
});

test("food search corrects a common typo and ranks complete dish matches first", () => {
  assert.equal(searchCatalogue("strawbery")[0]?.name, "Strawberries, raw");
  assert.equal(searchCatalogue("chicken biryani")[0]?.name, "Biryani with chicken");
});

test("food search offers useful partial matches when a full dish is not catalogued", () => {
  const results = searchCatalogue("avocado toast");
  assert.ok(results.some((food) => food.name === "Avocado, raw"));
  assert.ok(results.length > 0);
});
