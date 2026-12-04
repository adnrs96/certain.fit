const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const ts = require("typescript");

const root = join(__dirname, "..");
const modules = new Map();
function load(name) {
  if (modules.has(name)) return modules.get(name);
  const file = join(root, "src/client-app/nutrition", `${name}.ts`);
  const compiled = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const module = { exports: {} };
  new Function("require", "module", "exports", compiled)((name) =>
    name.startsWith("./") ? load(name.slice(2)) : require(name), module, module.exports);
  modules.set(name, module.exports);
  return module.exports;
}

const { foodSchema, scaled, sumNutrients, nutrientReading, recipeNutrients, daysFrom, isDayKey,
  youtubeVideoId, programmeWeekSchema, withEntry, withImportedProgramme, diarySchema, emptyDiary, workoutLinks } = load("model");
const { nutrientTrends } = load("trends");
const { findFoods, validBarcode, canonicalBarcode, productFood } = load("catalog");
const catalog = JSON.parse(readFileSync(join(root, "public/foods/indian-foods.json"), "utf8")).map((item) => foodSchema.parse(item));

test("catalogue finds Indian names and aliases and scales a portion from 100 g", () => {
  assert.equal(new Set(catalog.map((food) => food.id)).size, catalog.length);
  assert.ok(catalog.length > 50);
  assert.equal(findFoods(catalog, "phulka")[0].name, "Roti / chapati");
  assert.equal(findFoods(catalog, "TUVAr", "Dal & beans")[0].name, "Cooked toor dal");
  const idli = findFoods(catalog, "idli")[0];
  assert.equal(idli.nutrients.calories, 128);
  assert.equal(Math.round(scaled(idli.nutrients, idli.portion / 100).calories), 49);
});

test("recipe nutrition respects yield and serving count without inventing unknown values", () => {
  const [roti] = findFoods(catalog, "phulka");
  const recipe = { servings: 2, ingredients: [{ food: roti, amount: 100 }, {
    food: { ...roti, nutrients: { calories: 100, protein: 1 } }, amount: 50,
  }] };
  const single = recipeNutrients(recipe, 1);
  assert.equal(single.calories, 174.5);
  assert.equal(single.iron, undefined);
  assert.equal(recipeNutrients(recipe, 2).calories, 349);
  const partial = nutrientReading([{ calories: 100, iron: 0 }, { calories: 20 }], "iron");
  assert.deepEqual(partial, { amount: 0, complete: false });
  assert.deepEqual(sumNutrients([{ calories: 0, iron: 0 }]), { calories: 0, iron: 0 });
});

test("trends exclude unmarked, incomplete and out-of-window days and never diagnose missing labels", () => {
  const end = "2026-12-01";
  const days = {};
  const add = (offset, complete, nutrients) => {
    days[daysFrom(end, offset)] = { complete, entries: [{ nutrients }] };
  };
  for (let i = 0; i < 3; i++) add(-i, true, { calories: 1600, iron: 2, vitaminC: 100 });
  add(-3, false, { calories: 1600, iron: 1 });
  add(-5, true, { calories: 1500 });
  add(-7, true, { calories: 1600, iron: 0 });
  assert.equal(nutrientTrends(days, end).metrics.find(({ key }) => key === "iron").low, false);
  add(-3, true, { calories: 1600, iron: 2, vitaminC: 100 });
  const result = nutrientTrends(days, end);
  assert.equal(result.completedDays, 5);
  assert.deepEqual(result.metrics.filter(({ low }) => low).map(({ key }) => key), ["iron"]);
  assert.equal(result.metrics.find(({ key }) => key === "vitaminC").average, 100);
  assert.equal(result.metrics.find(({ key }) => key === "vitaminD").average, undefined);
});

test("barcode lookup validates GTIN digits and uses label units, not estimated nutrients", () => {
  assert.ok(validBarcode("3017620422003"));
  assert.ok(!validBarcode("3017620422004"));
  assert.equal(canonicalBarcode("04252614", true), "042100005264");
  assert.ok(validBarcode(canonicalBarcode("04252614", true)));
  const food = productFood("3017620422003", { product: {
    product_name: "Example beverage", product_quantity_unit: "ml",
    serving_quantity_unit: "ml", serving_quantity: 200,
    nutriments: { "energy-kj_100g": 418.4, sodium_100g: 0.13, "vitamin-b12_100g": 0.0000024, iron_100g: 0 },
    nutriments_estimated: { calcium_100g: 0.13 },
  } });
  assert.equal(food.unit, "ml");
  assert.equal(food.portion, 200);
  assert.ok(Math.abs(food.nutrients.calories - 100) < 1e-10);
  assert.equal(food.nutrients.sodium, 130);
  assert.equal(food.nutrients.vitaminB12, 2.4);
  assert.equal(food.nutrients.iron, 0);
  assert.equal(food.nutrients.calcium, undefined);
  assert.throws(() => productFood("3017620422003", { product: { product_name: "No label" } }), /No usable nutrition label/);
});

test("recipe references only accept real YouTube URL shapes and IDs", () => {
  assert.equal(youtubeVideoId("https://youtu.be/aqz-KE-bpKQ?t=1"), "aqz-KE-bpKQ");
  assert.equal(youtubeVideoId("https://www.youtube.com/shorts/aqz-KE-bpKQ"), "aqz-KE-bpKQ");
  assert.equal(youtubeVideoId("https://www.youtube.com.evil.example/watch?v=aqz-KE-bpKQ"), undefined);
  assert.equal(youtubeVideoId("https://www.youtube.com/playlist?list=aqz-KE-bpKQ"), undefined);
});

test("programme exchange accepts one calendar week and adding food reopens a completed day", () => {
  const monday = "2026-11-30";
  const week = { version: 1, monday, days: Object.fromEntries(Array.from({ length: 7 }, (_, index) =>
    [daysFrom(monday, index), { movement: null, meals: [], directive: "" }])) };
  assert.ok(programmeWeekSchema.safeParse(week).success);
  assert.ok(!programmeWeekSchema.safeParse({ ...week, monday: "2026-12-01" }).success);
  assert.ok(!isDayKey("2026-02-31"));
  const existing = { ...emptyDiary, days: { [monday]: { complete: true, entries: [] } } };
  const next = withEntry(existing, monday, { id: "food", slot: "Lunch", name: "Dal", portion: "100 g", nutrients: { calories: 145 } });
  assert.equal(next.days[monday].complete, false);
  assert.equal(next.days[monday].entries.length, 1);
  assert.equal(existing.days[monday].complete, true);
});

test("importing a coach week records the date without changing diary entries or older plans", () => {
  const monday = "2026-11-30";
  const olderDay = "2026-11-23";
  const week = programmeWeekSchema.parse({
    version: 1, monday, days: Object.fromEntries(Array.from({ length: 7 }, (_, index) =>
      [daysFrom(monday, index), { movement: null, meals: [], directive: "Coach's plan" }])),
  });
  const existing = { ...emptyDiary, plan: { [olderDay]: { movement: null, meals: [], directive: "Older plan" } } };
  const imported = diarySchema.parse(withImportedProgramme(existing, week));
  assert.equal(imported.coachWeekStart, monday);
  assert.deepEqual(imported.days, existing.days);
  assert.equal(imported.plan[olderDay].directive, "Older plan");
  assert.equal(imported.plan[monday].directive, "Coach's plan");
  assert.equal(existing.coachWeekStart, undefined);
  assert.ok(diarySchema.safeParse(existing).success);
});

test("custom workout links safely round-trip the saved routine title", () => {
  const name = "Upper + lower & core";
  const link = workoutLinks(undefined, name);
  assert.equal(new URL(link.native).searchParams.get("name"), name);
  assert.equal(new URL(link.web, "https://www.certain.fit").searchParams.get("name"), name);
  assert.equal(workoutLinks(undefined, "Bad\nname"), undefined);
});
