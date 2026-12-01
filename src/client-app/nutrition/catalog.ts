import { z } from "zod";
import { foodSchema, type Food, type Nutrients } from "./model";

const catalogSchema = z.array(foodSchema);
let catalog: Promise<Food[]> | undefined;

export function loadCatalog() {
  catalog ??= fetch("/foods/indian-foods.json")
    .then(async (response) => {
      if (!response.ok) throw new Error("The food catalogue couldn't load. Try again.");
      return catalogSchema.parse(await response.json());
    })
    .catch((error: unknown) => {
      catalog = undefined;
      throw error;
    });
  return catalog;
}

export function findFoods(foods: Food[], query: string, category = "All") {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return foods.filter((food) =>
    (category === "All" || food.category === category) &&
    terms.every((term) => `${food.name} ${food.aliases.join(" ")}`.toLowerCase().includes(term)),
  );
}

export function validBarcode(value: string) {
  if (!/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(value)) return false;
  let sum = 0;
  for (let i = value.length - 2, weight = 3; i >= 0; i--, weight = 4 - weight) {
    sum += Number(value[i]) * weight;
  }
  return (10 - sum % 10) % 10 === Number(value.at(-1));
}

export function canonicalBarcode(text: string, compressed: boolean) {
  if (!compressed) return text;
  if (!/^[01]\d{7}$/.test(text)) return "";
  const [system, a, b, c, d, e, f, checksum] = text;
  if ("012".includes(f)) return `${system}${a}${b}${f}0000${c}${d}${e}${checksum}`;
  if (f === "3") return `${system}${a}${b}${c}00000${d}${e}${checksum}`;
  if (f === "4") return `${system}${a}${b}${c}${d}00000${e}${checksum}`;
  return `${system}${a}${b}${c}${d}${e}0000${f}${checksum}`;
}

const productSchema = z.object({
  status: z.string().optional(),
  product: z.object({
    product_name: z.string().optional(),
    product_name_en: z.string().optional(),
    brands: z.string().optional(),
    product_quantity_unit: z.string().optional(),
    serving_quantity_unit: z.string().optional(),
    serving_quantity: z.number().optional(),
    nutriments: z.record(z.unknown()).optional(),
  }).optional(),
});

function measured(data: Record<string, unknown>, key: string, factor = 1) {
  const raw = data[`${key}_100g`];
  if (typeof raw !== "number" || !Number.isFinite(raw) || raw < 0) return undefined;
  return raw * factor;
}

export function productFood(code: string, payload: unknown): Food {
  const parsed = productSchema.safeParse(payload);
  if (!parsed.success) throw new Error("The barcode service returned an unreadable label.");
  const product = parsed.data.product;
  const data = product?.nutriments;
  if (!product || !data) throw new Error("No usable nutrition label was found for this barcode. You can enter the label manually.");
  const name = product.product_name_en?.trim() || product.product_name?.trim();
  const calories = measured(data, "energy-kcal") ?? measured(data, "energy-kj", 1 / 4.184);
  if (!name || calories === undefined) throw new Error("This product is missing a name or calories. Use the package label to add it manually.");
  const unit = ["ml", "cl", "dl", "l"].includes(product.product_quantity_unit?.toLowerCase() ?? "") ||
    product.serving_quantity_unit?.toLowerCase() === "ml" ? "ml" : "g";
  const portion = product.serving_quantity_unit?.toLowerCase() === unit && product.serving_quantity > 0
    ? Math.min(product.serving_quantity, 5000) : 100;
  // Open Food Facts normalises mass-based *_100g values to grams, regardless of the label unit.
  const nutrients: Nutrients = {
    calories, protein: measured(data, "proteins"), carbs: measured(data, "carbohydrates"),
    fat: measured(data, "fat"), fiber: measured(data, "fiber"), sugar: measured(data, "sugars"),
    saturatedFat: measured(data, "saturated-fat"), sodium: measured(data, "sodium", 1000),
    calcium: measured(data, "calcium", 1000), iron: measured(data, "iron", 1000),
    magnesium: measured(data, "magnesium", 1000), potassium: measured(data, "potassium", 1000),
    zinc: measured(data, "zinc", 1000), vitaminC: measured(data, "vitamin-c", 1000),
    vitaminB12: measured(data, "vitamin-b12", 1_000_000), vitaminD: measured(data, "vitamin-d", 1_000_000),
  };
  const food = foodSchema.safeParse({
    id: `barcode-${code}`, name: [name, product.brands?.trim()].filter(Boolean).join(" · ").slice(0, 100),
    category: "Packaged", aliases: [], unit, portion, portionLabel: `${portion} ${unit}`,
    source: "barcode", sourceId: code, nutrients,
  });
  if (!food.success) throw new Error("This package label contains unsupported nutrition values.");
  return food.data;
}

export async function lookupBarcode(code: string, signal: AbortSignal) {
  if (!validBarcode(code)) throw new Error("Enter a valid EAN or UPC number from the package.");
  const fields = "product_name,product_name_en,brands,product_quantity_unit,serving_quantity_unit,serving_quantity,nutriments";
  const response = await fetch(`https://world.openfoodfacts.org/api/v3/product/${code}?fields=${fields}`, {
    headers: { "X-User-Agent": "CertainNutrition/1.0 (https://www.certain.fit/)" },
    signal,
  });
  if (response.status === 404) throw new Error("This barcode wasn't found. You can add the item from its package label instead.");
  if (!response.ok) throw new Error("Barcode lookup is temporarily unavailable. Try again or enter the label manually.");
  return productFood(code, await response.json());
}
