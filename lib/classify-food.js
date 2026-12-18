const produce = new Set([
  "banana",
  "orange",
  "lemon",
  "fig",
  "pineapple",
  "strawberry",
  "jackfruit",
  "pomegranate",
  "custard apple",
  "granny smith",
  "broccoli",
  "cauliflower",
  "head cabbage",
  "zucchini",
  "cucumber",
  "artichoke",
  "bell pepper",
  "corn",
  "butternut squash",
  "spaghetti squash",
  "acorn squash",
]);

export async function classifyFood(file) {
  const { ImageClassifier, FilesetResolver } =
    await import("@mediapipe/tasks-vision");
  const img = new Image(),
    url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas"),
      scale = Math.min(1, 640 / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("The browser could not read this picture.");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const files = await FilesetResolver.forVisionTasks("/food-runtime");
    async function predict(path, maxResults, scoreThreshold) {
      const model = await ImageClassifier.createFromOptions(files, {
        baseOptions: { modelAssetPath: path, delegate: "CPU" },
        displayNamesLocale: "en",
        maxResults,
        scoreThreshold,
        runningMode: "IMAGE",
      });
      try {
        return model
          .classify(canvas)
          .classifications[0].categories.map(
            (category) => category.displayName || category.categoryName,
          )
          .filter(
            (name) => name && !name.startsWith("/") && !name.startsWith("__"),
          );
      } finally {
        model.close();
      }
    }
    // Check the whole image first. A single fruit can look like a dessert to the dish model.
    const candidates = await predict("/models/whole-foods.tflite", 8, 0.12);
    const [first] = candidates;
    const dishes = await predict("/models/food-v1.tflite", 8, 0.10);
    const featured =
      first && produce.has(first.toLowerCase())
        ? [first === "Granny Smith" ? "Granny Smith apple" : first]
        : [];
    return [
      ...new Set([
        ...featured,
        ...dishes,
        ...candidates.map((name) =>
          name === "Granny Smith" ? "Granny Smith apple" : name,
        ),
      ]),
    ].slice(0, 8);
  } finally {
    URL.revokeObjectURL(url);
  }
}
