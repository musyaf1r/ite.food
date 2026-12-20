const allergenTerms: Record<string, string[]> = {
  "Susu / dairy": ["susu", "keju", "mentega", "yogurt", "krim", "kefir", "buttermilk", "whey"],
  Telur: ["telur", "mayones"],
  "Kacang tanah": ["kacang tanah"],
  "Kacang pohon": ["almond", "mete", "kenari", "pistachio", "hazelnut", "makadamia", "pecan", "kacang brasil", "kastanye", "kacang pinus"],
  "Gluten / gandum": ["gandum", "terigu", "jelai", "barley", "rye", "semolina", "couscous", "bulgur", "pasta", "roti"],
  Kedelai: ["kedelai", "tahu", "tempe", "edamame", "kembang tahu", "tauco", "miso", "shoyu"],
  Ikan: ["ikan", "salmon", "tuna", "sarden", "teri", "makarel", "kaviar", "tobiko", "ikura"],
  "Udang / kerang / krustasea": ["udang", "lobster", "kepiting", "rajungan", "cumi", "sotong", "gurita", "kerang", "tiram", "remis", "abalon"],
  Wijen: ["wijen"],
  "Babi / non-halal": ["babi", "lard", "pork", "mirin", "sake"],
  Jagung: ["jagung", "maizena"],
};

const normalize = (value: string) => value.toLocaleLowerCase("id-ID").trim();

export function isRestrictedIngredient(
  name: string,
  preferences: { allergies: string[]; dislikedIngredients: string[] },
) {
  const item = normalize(name);
  const allergyMatch = preferences.allergies.some((allergy) =>
    (allergenTerms[allergy] ?? [allergy]).some((term) => item.includes(normalize(term)) || normalize(term).includes(item)),
  );
  const dislikedMatch = preferences.dislikedIngredients.some((disliked) =>
    item === normalize(disliked) || item.includes(normalize(disliked)) || normalize(disliked).includes(item),
  );
  return allergyMatch || dislikedMatch;
}
