"""Rebuild the curated USDA catalog from the official FNDDS and SR Legacy ZIPs."""

import csv
import io
import json
import sys
import zipfile


NUTRIENTS = {
    1008: "calories", 1003: "protein", 1005: "carbs", 1004: "fat",
    1079: "fiber", 2000: "sugar", 1258: "saturatedFat", 1093: "sodium",
    1087: "calcium", 1089: "iron", 1090: "magnesium", 1092: "potassium",
    1095: "zinc", 1162: "vitaminC", 1178: "vitaminB12",
    1114: "vitaminD", 1190: "folate", 1106: "vitaminA",
}

# Public-domain food records selected by ID; portion weights are suggested log defaults.
DISHES = [
    (2707713, "Roti / chapati", "Breads & grains", "phulka chapatti flatbread", 40, "1 roti"),
    (2707613, "Naan", "Breads & grains", "tandoori flatbread", 70, "1 small naan"),
    (2707715, "Paratha", "Breads & grains", "parantha layered flatbread", 70, "1 paratha"),
    (2707427, "Dal", "Dal & beans", "dhal daal lentil tarka tadka", 150, "1 small bowl"),
    (2707431, "Lentil curry", "Dal & beans", "lentil dal gravy", 150, "1 small bowl"),
    (2707430, "Sambar", "Dal & beans", "sambhar vegetable lentil stew", 150, "1 small bowl"),
    (2708346, "Idli", "Breakfast & snacks", "idly rice cake", 38, "1 idli"),
    (2708347, "Plain dosa", "Breakfast & snacks", "dosai rice crepe", 80, "1 dosa"),
    (2709129, "Dosa with filling", "Breakfast & snacks", "masala dosa dosai", 267, "1 medium dosa"),
    (2708730, "Samosa", "Breakfast & snacks", "samosas", 100, "1 large samosa"),
    (2710066, "Pakora", "Breakfast & snacks", "pakoda bhaji fritter", 12, "1 pakora"),
    (2708985, "Vegetable biryani", "Breads & grains", "veg biriyani biriani", 172, "1 cup"),
    (2706538, "Chicken biryani", "Mains", "chicken biriyani biriani", 196, "1 cup"),
    (2706490, "Meat biryani", "Mains", "biriyani biriani", 196, "1 cup"),
    (2706437, "Chicken curry", "Mains", "chicken gravy", 150, "1 small bowl"),
    (2706438, "Chicken curry with rice", "Mains", "chicken rice", 200, "1 cup"),
    (2706460, "Fish curry", "Mains", "machli fish gravy", 150, "1 small bowl"),
    (2709631, "Palak paneer", "Mains", "saag paneer spinach", 150, "1 small bowl"),
    (2710067, "Vegetable curry", "Mains", "sabzi mixed veg subzi", 150, "1 small bowl"),
    (2705740, "Paneer", "Dairy & eggs", "cottage cheese fresh Indian cheese", 50, "50 g"),
    (2709309, "Chutney", "Ingredients", "chatni condiment", 16, "1 tablespoon"),
    (2710168, "Ghee", "Ingredients", "clarified butter", 5, "1 teaspoon"),
]

STAPLES = [
    (169757, "Cooked white rice", "Breads & grains", "chawal bhaat basmati plain", 150, "1 small bowl"),
    (168871, "Cooked millet", "Breads & grains", "millets", 150, "1 small bowl"),
    (168893, "Whole wheat atta", "Breads & grains", "atta chapati flour raw", 30, "30 g"),
    (168943, "Jowar flour", "Breads & grains", "sorghum flour raw", 30, "30 g"),
    (169705, "Oats, dry", "Breads & grains", "porridge oats oatmeal", 40, "40 g dry"),
    (172421, "Cooked lentils", "Dal & beans", "dal dhal daal", 150, "1 small bowl"),
    (172437, "Cooked toor dal", "Dal & beans", "tuvar arhar pigeon pea red gram", 150, "1 small bowl"),
    (173740, "Cooked rajma", "Dal & beans", "kidney red beans", 150, "1 small bowl"),
    (173757, "Cooked chana", "Dal & beans", "chickpeas chole kabuli garbanzo", 150, "1 small bowl"),
    (174257, "Cooked moong", "Dal & beans", "mung green gram whole", 150, "1 small bowl"),
    (174284, "Masoor dal, dry", "Dal & beans", "red lentils masur raw", 40, "40 g dry"),
    (171284, "Plain curd / dahi", "Dairy & eggs", "yoghurt yogurt unsweetened whole milk", 100, "1 small bowl"),
    (172217, "Whole milk", "Dairy & eggs", "doodh cow milk unfortified", 240, "1 glass"),
    (173424, "Boiled egg", "Dairy & eggs", "anda eggs", 50, "1 large egg"),
    (171477, "Roasted chicken breast", "Mains", "chicken cooked skinless", 100, "100 g"),
    (168463, "Cooked palak", "Fruit & vegetables", "spinach greens", 100, "100 g"),
    (169261, "Cooked bhindi", "Fruit & vegetables", "okra ladyfinger", 100, "100 g"),
    (170397, "Cooked gobi", "Fruit & vegetables", "cauliflower phool gobhi", 100, "100 g"),
    (170438, "Boiled aloo", "Fruit & vegetables", "potato boiled", 120, "1 small potato"),
    (170420, "Cooked matar", "Fruit & vegetables", "peas green peas", 80, "½ cup"),
    (169976, "Cooked patta gobi", "Fruit & vegetables", "cabbage band gobhi", 100, "100 g"),
    (170457, "Tomato", "Fruit & vegetables", "tamatar raw", 100, "1 small tomato"),
    (170000, "Onion", "Fruit & vegetables", "pyaz pyaaz raw", 100, "1 small onion"),
    (169910, "Mango", "Fruit & vegetables", "aam mangos", 150, "150 g flesh"),
    (169926, "Papaya", "Fruit & vegetables", "papita", 140, "1 cup"),
    (173044, "Guava", "Fruit & vegetables", "amrood peru", 100, "100 g"),
    (173944, "Banana", "Fruit & vegetables", "kela", 118, "1 medium banana"),
    (174288, "Besan", "Ingredients", "gram flour chickpea flour", 30, "30 g"),
    (169997, "Dhania leaves", "Ingredients", "coriander cilantro raw", 10, "10 g"),
    (172231, "Turmeric powder", "Ingredients", "haldi ground spice", 3, "1 teaspoon"),
    (170162, "Cashews", "Ingredients", "kaju raw nuts", 28, "1 small handful"),
    (172430, "Peanuts", "Ingredients", "moongphali groundnut raw", 28, "1 small handful"),
]


def build(survey_zip, legacy_zip):
    with zipfile.ZipFile(survey_zip) as archive:
        survey = {
            entry["fdcId"]: {n["nutrient"]["id"]: n["amount"] for n in entry["foodNutrients"]}
            for entry in json.load(archive.open("surveyDownload.json"))["SurveyFoods"]
            if entry["fdcId"] in {row[0] for row in DISHES}
        }
    with zipfile.ZipFile(legacy_zip) as archive:
        name, = (name for name in archive.namelist() if name.endswith("/food_nutrient.csv"))
        legacy = {row[0]: {} for row in STAPLES}
        for row in csv.DictReader(io.TextIOWrapper(archive.open(name), encoding="utf-8")):
            food, nutrient = int(row["fdc_id"]), int(row["nutrient_id"])
            if food in legacy and nutrient in NUTRIENTS and row["amount"]:
                legacy[food].setdefault(nutrient, float(row["amount"]))

    foods = []
    for data, selection in ((survey, DISHES), (legacy, STAPLES)):
        for record, title, group, aliases, amount, portion in selection:
            nutrients = {
                key: data[record][nutrient]
                for nutrient, key in NUTRIENTS.items()
                if nutrient in data[record]
            }
            if not all(key in nutrients for key in ("calories", "protein", "carbs", "fat")):
                raise ValueError(f"{record} is missing a core nutrient")
            foods.append(dict(id=f"usda-{record}", name=title, category=group, aliases=aliases.split(),
                              unit="g", portion=amount, portionLabel=portion, source="usda",
                              sourceId=str(record), nutrients=nutrients))
    return foods


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit("Usage: build-indian-foods.py FNDDS.zip SR_LEGACY.zip public/foods/indian-foods.json")
    values = build(*sys.argv[1:3])
    with open(sys.argv[3], "w", encoding="utf-8") as output:
        output.write("[\n" + ",\n".join(f"  {json.dumps(value, ensure_ascii=False)}" for value in values) + "\n]\n")
