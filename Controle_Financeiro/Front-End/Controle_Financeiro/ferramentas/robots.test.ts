import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("o robots.txt só tem regras válidas e deixa ler o site", () => {
  const linhas = readFileSync("public/robots.txt", "utf-8").trim().split("\n");

  expect(linhas).toEqual(["User-agent: *", "Allow: /"]);
});
