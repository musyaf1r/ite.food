import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COOKING_TOOLS } from "@/data/cooking-tools";

describe("cooking tool photos", () => {
  it("provides an existing photo for every catalog tool", () => {
    for (const tool of COOKING_TOOLS) {
      expect(existsSync(join(process.cwd(), "public", tool.image.slice(1))), tool.name).toBe(true);
    }
  });
});
