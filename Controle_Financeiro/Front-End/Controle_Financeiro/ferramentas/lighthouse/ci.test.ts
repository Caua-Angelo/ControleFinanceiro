import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const fluxo = readFileSync("../../../.github/workflows/frontend.yml", "utf-8");
const { scripts } = JSON.parse(readFileSync("package.json", "utf-8"));

it("o CI mede o site com o Lighthouse depois do build", () => {
  expect(scripts.lighthouse).toBe("node ferramentas/lighthouse/medir.ts");
  expect(fluxo.indexOf("run: npm run lighthouse")).toBeGreaterThan(fluxo.indexOf("run: npm run build"));
  expect(fluxo).not.toContain("continue-on-error");
});
