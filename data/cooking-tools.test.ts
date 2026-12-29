import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COOKING_TOOLS, getVisibleCookingTools } from "@/data/cooking-tools";

describe("cooking tool photos", () => {
  it("provides an existing photo for every catalog tool", () => {
    for (const tool of COOKING_TOOLS) {
      expect(existsSync(join(process.cwd(), "public", tool.image.slice(1))), tool.name).toBe(true);
    }
  });

  describe("cooking tool carousel", () => {
    it("shows a three-card window and wraps around the catalog", () => {
      expect(getVisibleCookingTools(0).map(({ tool }) => tool.id)).toEqual([
        "loyang",
        "kompor",
        "wajan",
      ]);
      expect(getVisibleCookingTools(1).map(({ tool }) => tool.id)).toEqual([
        "kompor",
        "wajan",
        "panci",
      ]);
      expect(getVisibleCookingTools(COOKING_TOOLS.length - 1).map(({ tool }) => tool.id)).toEqual([
        "spatula",
        "loyang",
        "kompor",
      ]);
    });
  });
});
