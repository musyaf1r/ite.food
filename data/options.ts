export const ALLERGIES = [
  "Susu / dairy",
  "Telur",
  "Kacang tanah",
  "Kacang pohon",
  "Gluten / gandum",
  "Kedelai",
  "Ikan",
  "Udang / kerang / krustasea",
  "Wijen",
  "Babi / non-halal",
  "Jagung",
  "Lainnya",
];

export const MEAL_TIMES = ["Sarapan", "Bekal", "Makan siang", "Makan malam", "Snack"];
export const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
export const DIETS = [
  "Bebas / umum", "Vegetarian", "Vegan", "Pescatarian", "Keto", "Protein tinggi",
  "GLP-1 friendly", "Anti-inflammatory", "Mediterranean", "Rendah gula",
  "Rendah karbohidrat", "Halal friendly",
];
export const COOKING_VIBES = [
  "Cepat & mudah", "One pan", "Batch cook", "Family favorite",
  "Comfort classics", "Fresh & light", "Fiber forward", "Takeout at home",
];
export const BUDGET_PRESETS = [
  BigInt(100_000),
  BigInt(250_000),
  BigInt(500_000),
  BigInt(1_000_000),
];
export const CALORIE_PRESETS = [1_500, 1_800, 2_000, 2_500];

export function parseBudgetAmount(value: string): bigint | null {
  if (!/^\d+$/.test(value)) return null;

  const amount = BigInt(value);
  return amount > BigInt(0)
    ? amount
    : null;
}
