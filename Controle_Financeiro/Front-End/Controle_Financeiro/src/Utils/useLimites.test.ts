import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { consultarCategoria } from "../Services/CategoriaService";
import { listarOrcamentos } from "../Services/OrcamentoService";
import { useLimites } from "./useLimites";

vi.mock("../Services/CategoriaService", () => ({ consultarCategoria: vi.fn() }));
vi.mock("../Services/OrcamentoService", () => ({ listarOrcamentos: vi.fn() }));

afterEach(() => vi.restoreAllMocks());

describe("useLimites", () => {
  it("guarda as categorias mesmo quando os limites falham", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(listarOrcamentos).mockRejectedValue(new Error("fora do ar"));
    vi.mocked(consultarCategoria).mockResolvedValue([{ id: 1, descricao: "Mercado", finalidade: 1 }]);

    const { result } = renderHook(() => useLimites());

    await waitFor(() => expect(result.current.estado).toBe("falhou"));
    expect(result.current.categorias).toHaveLength(1);
  });
});
