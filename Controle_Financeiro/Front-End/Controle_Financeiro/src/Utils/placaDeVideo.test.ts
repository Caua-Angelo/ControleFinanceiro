import { afterEach, describe, expect, it, vi } from "vitest";

import { simularPlacaDeVideo } from "../test/placaDeVideo";
import { temPlacaDeVideo } from "./placaDeVideo";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("temPlacaDeVideo", () => {
  it.each([
    ["ANGLE (NVIDIA, NVIDIA GeForce GTX 1650 Direct3D11)", true],
    ["Apple GPU", true],
    ["ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)", false],
    ["ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11)", false],
    ["llvmpipe (LLVM 15.0.7, 256 bits)", false],
  ])("%s: %s", (nome, esperado) => {
    simularPlacaDeVideo(nome);
    expect(temPlacaDeVideo()).toBe(esperado);
  });

  it("sem WebGL 2, não tem", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    expect(temPlacaDeVideo()).toBe(false);
  });
});
