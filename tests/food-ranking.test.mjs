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
