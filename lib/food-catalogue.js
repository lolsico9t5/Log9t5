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
  strawberry: "strawberries",
  strawbery: "strawberries",
  strawberries: "strawberries",
  aubergines: "eggplant",
  tomatoes: "tomato",
  potatoes: "potato",
  chillies: "chili",
  chilli: "chili",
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
  ["strawberry", "Strawberries, raw"],
  ["strawbery", "Strawberries, raw"],
  ["strawberries", "Strawberries, raw"],
]);
function editDistance(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    let minimum = i;
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + Number(a[i - 1] !== b[j - 1]),
      );
      minimum = Math.min(minimum, current[j]);
    }
    if (minimum > limit) return limit + 1;
    previous = current;
  }
  return previous[b.length];
}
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
    let score = 0,
      matched = 0;
    for (const word of query) {
      const alias = substitutions[word];
      if (tokens.includes(word)) {
        score += 30;
        matched += 1;
      } else if (alias && tokens.includes(alias)) {
        score += 23;
        matched += 1;
      } else if (
        tokens.some(
          (token) =>
            token.startsWith(word) || (alias && token.startsWith(alias)),
        )
      ) {
        score += 10;
        matched += 1;
      } else {
        const fuzzy =
          query.length <= 3 && word.length >= 5 && word.length <= 12
            ? tokens.reduce((best, token) => {
                if (token.length < 5) return best;
                const limit = word.length > 8 ? 2 : 1;
                return Math.min(best, editDistance(word, token, limit));
              }, Infinity)
            : Infinity;
        if (fuzzy <= (word.length > 8 ? 2 : 1)) {
          score += 9 - fuzzy * 2;
          matched += 1;
        } else {
          score -= 30;
        }
      }
    }
    if (!matched) continue;
    if (food.row[0] === preferred) score += 300;
    if (tokens.join(" ") === phrase) score += 250;
    if (tokens[0] === query[0] || tokens[0] === substitutions[query[0]]) score += 15;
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
