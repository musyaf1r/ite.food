export type CookingTool = {
  id: string;
  name: string;
  image: string;
  defaultSelected: boolean;
};

export const COOKING_TOOLS: CookingTool[] = [
  { id: "kompor", name: "Kompor", image: "/images/alat/kompor.jpg", defaultSelected: true },
  { id: "wajan", name: "Wajan", image: "/images/alat/wajan.jpg", defaultSelected: true },
  { id: "panci", name: "Panci", image: "/images/alat/panci.jpg", defaultSelected: true },
  { id: "rice-cooker", name: "Rice cooker", image: "/images/alat/rice-cooker.jpg", defaultSelected: true },
  { id: "air-fryer", name: "Air fryer", image: "/images/alat/air-fryer.jpg", defaultSelected: false },
  { id: "oven", name: "Oven", image: "/images/alat/oven.jpg", defaultSelected: false },
  { id: "blender", name: "Blender", image: "/images/alat/blender.jpg", defaultSelected: false },
  { id: "teflon", name: "Teflon", image: "/images/alat/teflon.jpg", defaultSelected: false },
  { id: "kukusan", name: "Kukusan", image: "/images/alat/kukusan.jpg", defaultSelected: false },
  { id: "panci-presto", name: "Panci presto", image: "/images/alat/panci-presto.jpg", defaultSelected: false },
  { id: "microwave", name: "Microwave", image: "/images/alat/microwave.jpg", defaultSelected: false },
  { id: "grill-pan", name: "Grill pan", image: "/images/alat/grill-pan.jpg", defaultSelected: false },
  { id: "pisau", name: "Pisau dapur", image: "/images/alat/pisau-dapur.jpg", defaultSelected: true },
  { id: "talenan", name: "Talenan", image: "/images/alat/talenan.jpg", defaultSelected: true },
  { id: "cobek", name: "Cobek & ulekan", image: "/images/alat/cobek-ulekan.jpg", defaultSelected: false },
  { id: "spatula", name: "Spatula", image: "/images/alat/spatula.jpg", defaultSelected: false },
  { id: "loyang", name: "Loyang", image: "/images/alat/loyang.jpg", defaultSelected: false },
];

export function getVisibleCookingTools(activeIndex: number) {
  return [-1, 0, 1].map((position) => {
    const index = (activeIndex + position + COOKING_TOOLS.length) % COOKING_TOOLS.length;
    return { position, index, tool: COOKING_TOOLS[index] };
  });
}
