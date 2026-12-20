export type CookingTool = {
  id: string;
  name: string;
  category: string;
  image: string;
  defaultSelected: boolean;
};

export const COOKING_TOOLS: CookingTool[] = [
  { id: "kompor", name: "Kompor", category: "Panas", image: "/images/alat/kompor.jpg", defaultSelected: true },
  { id: "wajan", name: "Wajan", category: "Panas", image: "/images/alat/wajan.jpg", defaultSelected: true },
  { id: "panci", name: "Panci", category: "Panas", image: "/images/alat/panci.jpg", defaultSelected: true },
  { id: "rice-cooker", name: "Rice cooker", category: "Listrik", image: "/images/alat/rice-cooker.jpg", defaultSelected: true },
  { id: "air-fryer", name: "Air fryer", category: "Listrik", image: "/images/alat/air-fryer.jpg", defaultSelected: false },
  { id: "oven", name: "Oven", category: "Panas", image: "/images/alat/oven.jpg", defaultSelected: false },
  { id: "blender", name: "Blender", category: "Listrik", image: "/images/alat/blender.jpg", defaultSelected: false },
  { id: "teflon", name: "Teflon", category: "Panas", image: "/images/alat/teflon.jpg", defaultSelected: false },
  { id: "kukusan", name: "Kukusan", category: "Panas", image: "/images/alat/kukusan.jpg", defaultSelected: false },
  { id: "panci-presto", name: "Panci presto", category: "Panas", image: "/images/alat/panci-presto.jpg", defaultSelected: false },
  { id: "microwave", name: "Microwave", category: "Listrik", image: "/images/alat/microwave.jpg", defaultSelected: false },
  { id: "grill-pan", name: "Grill pan", category: "Panas", image: "/images/alat/grill-pan.jpg", defaultSelected: false },
  { id: "pisau", name: "Pisau dapur", category: "Persiapan", image: "/images/alat/pisau-dapur.jpg", defaultSelected: true },
  { id: "talenan", name: "Talenan", category: "Persiapan", image: "/images/alat/talenan.jpg", defaultSelected: true },
  { id: "cobek", name: "Cobek & ulekan", category: "Persiapan", image: "/images/alat/cobek-ulekan.jpg", defaultSelected: false },
  { id: "spatula", name: "Spatula", category: "Persiapan", image: "/images/alat/spatula.jpg", defaultSelected: false },
  { id: "loyang", name: "Loyang", category: "Panas", image: "/images/alat/loyang.jpg", defaultSelected: false },
];
