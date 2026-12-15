import rows from "./foods-usda.json" with { type: "json" };
import referenceFoods from "./foods-sr.json" with { type: "json" };
const substitutions = {
  yoghurt: "yogurt",
  aubergine: "eggplant",
  brinjal: "eggplant",
  garbanzo: "chickpeas",
  bhindi: "okra",
  roti: "chapati",
  dahl: "lentils",
  dal: "lentils",
  curd: "yogurt",
  bananas: "banana",
  eggs: "egg",
  oats: "oatmeal",
};
// Common single-food searches should lead with an ordinary serving.
const standardFoods = new Map([
  ["banana", "Banana, raw"],
  ["rice", "Rice, white, cooked, no added fat"],
  ["egg", "Egg, whole, boiled or poached"],
  ["okra", "Okra, raw"],
  ["yogurt", "Yogurt, plain, whole milk"],
]);
const words = (text) =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
const index = [
  ...rows.map((row) => ({ row, source: "USDA FNDDS 2021–2023" })),
  ...referenceFoods.map((row) => ({ row, source: "USDA SR Legacy" })),
].map((food) => ({ ...food, words: words(food.row[0]) }));
export function searchCatalogue(term) {
  const query = words(term);
  if (!query.length) return [];
  const phrase = query.join(" ");
  const preferred = standardFoods.get(substitutions[phrase] || phrase);
  const ranked = [];
  for (const food of index) {
    const tokens = food.words;
    let score = 0;
    for (const word of query) {
      const alias = substitutions[word];
      if (tokens.includes(word)) score += 30;
      else if (alias && tokens.includes(alias)) score += 23;
      else if (tokens.some(token => token.startsWith(word) || (alias && token.startsWith(alias)))) score += 10;
      else { score = -1; break; }
    }
    if (score < 0) continue;
    if (food.row[0] === preferred) score += 300;
    if (tokens.join(" ") === phrase) score += 250;
    if (tokens[0] === query[0] || tokens[0] === substitutions[query[0]]) score += 60;
    ranked.push({food,score:score - tokens.length});
  }
  return ranked.sort((a,b)=>b.score-a.score).map(item=>item.food)
    .slice(0, 12)
    .map(({ row: [name, fdc, kcal, protein, carbs, fat], source }) => ({
      name: String(name),
      quantity: "1",
      unit: "100 g",
      basis: "100g",
      kcal: String(kcal),
      protein: protein == null ? "" : String(protein),
      carbs: carbs == null ? "" : String(carbs),
      fat: fat == null ? "" : String(fat),
      source: source + " #" + fdc,
    }));
}
