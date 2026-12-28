const allergenTerms: Record<string, string[]> = {
  "Susu / dairy": ["susu", "milk", "keju", "cheese", "mentega", "butter", "yogurt", "krim", "cream", "kefir", "buttermilk", "whey"],
  Telur: ["telur", "egg", "mayones", "mayonnaise"],
  "Kacang tanah": ["kacang tanah", "peanut"],
  "Kacang pohon": ["almond", "mete", "cashew", "kenari", "walnut", "pistachio", "hazelnut", "makadamia", "macadamia", "pecan", "kacang brasil", "brazil nut", "kastanye", "chestnut", "kacang pinus", "pine nut"],
  "Gluten / gandum": ["gandum", "wheat", "terigu", "flour", "jelai", "barley", "rye", "semolina", "couscous", "bulgur", "pasta", "roti", "bread", "kecap"],
  Kedelai: ["kedelai", "soy", "tahu", "tofu", "tempe", "edamame", "kembang tahu", "tauco", "miso", "shoyu", "tamari", "kecap"],
  Ikan: ["ikan", "fish", "salmon", "tuna", "sarden", "sardine", "teri", "makarel", "mackerel", "cod", "kaviar", "tobiko", "ikura", "terasi", "kecap ikan", "petis"],
  "Udang / kerang / krustasea": ["udang", "shrimp", "prawn", "lobster", "kepiting", "crab", "rajungan", "cumi", "squid", "sotong", "gurita", "octopus", "kerang", "clam", "tiram", "oyster", "remis", "mussel", "scallop", "abalon", "terasi", "saus tiram", "petis", "ebi"],
  Wijen: ["wijen", "sesame"],
  "Babi / non-halal": ["babi", "pork", "bacon", "ham", "lard", "mirin", "sake"],
  Jagung: ["jagung", "corn", "maize", "maizena", "cornstarch"],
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
